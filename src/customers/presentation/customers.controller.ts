import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../auth/jwt-auth.guard.js';
import { Role } from '../../users/infrastructure/user.entity.js';
import { CustomersService } from '../application/customers.service.js';
import {
  CreateCustomerDto,
  CustomerResponseDto,
  toCustomerResponse,
  UpdateCustomerDto,
} from './customers.dto.js';

@ApiTags('customers')
@ApiCookieAuth()
@Roles(Role.ADMIN)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a customer' })
  @ApiOkResponse({ type: CustomerResponseDto })
  async create(@Body() body: CreateCustomerDto): Promise<CustomerResponseDto> {
    const customer = await this.customers.create(body);
    return toCustomerResponse(customer);
  }

  @Get()
  @ApiOperation({ summary: 'List all customers' })
  @ApiOkResponse({ type: [CustomerResponseDto] })
  async findAll(): Promise<CustomerResponseDto[]> {
    const customers = await this.customers.findAll();
    return customers.map(toCustomerResponse);
  }

  @Get('document/:document')
  @ApiOperation({ summary: 'Find a customer by CPF or CNPJ' })
  @ApiOkResponse({ type: CustomerResponseDto })
  async findByDocument(
    @Param('document') document: string,
  ): Promise<CustomerResponseDto> {
    const customer = await this.customers.findByDocument(document);
    return toCustomerResponse(customer);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a customer by ID' })
  @ApiOkResponse({ type: CustomerResponseDto })
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CustomerResponseDto> {
    const customer = await this.customers.findById(id);
    return toCustomerResponse(customer);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a customer' })
  @ApiOkResponse({ type: CustomerResponseDto })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateCustomerDto,
  ): Promise<CustomerResponseDto> {
    const customer = await this.customers.update(id, body);
    return toCustomerResponse(customer);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a customer' })
  @ApiNoContentResponse()
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.customers.remove(id);
  }
}
