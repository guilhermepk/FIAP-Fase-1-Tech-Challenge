import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ApiCookieAuth, ApiProperty, ApiTags } from '@nestjs/swagger';
import type { CookieOptions, Response } from 'express';
import { AuthService } from './auth.service.js';
import {
  ACCESS_TOKEN_COOKIE,
  type AuthenticatedRequest,
  Public,
} from './jwt-auth.guard.js';

class LoginBody {
  @ApiProperty({ example: 'admin@oficina.com' })
  email: string;

  @ApiProperty({ example: 'SenhaDeAcesso123!' })
  password: string;
}

const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.COOKIE_SECURE === 'true',
  maxAge: 60 * 60 * 1000,
  path: '/',
});

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(
    @Body() body: LoginBody,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = await this.auth.login(body?.email, body?.password);
    res.cookie(ACCESS_TOKEN_COOKIE, token, cookieOptions());
    return { message: 'Logged in' };
  }

  @Public()
  @Post('logout')
  @HttpCode(200)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(ACCESS_TOKEN_COOKIE, cookieOptions());
    return { message: 'Logged out' };
  }

  @ApiCookieAuth()
  @Get('me')
  me(@Req() req: AuthenticatedRequest) {
    return req.user;
  }
}
