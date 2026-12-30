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
  Query,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../auth/jwt-auth.guard.js';
import { Role } from '../../users/infrastructure/user.entity.js';
import { VehiclesService } from '../application/vehicles.service.js';
import {
  CreateVehicleDto,
  toVehicleResponse,
  UpdateVehicleDto,
  VehicleResponseDto,
} from './vehicles.dto.js';

@ApiTags('vehicles')
@ApiCookieAuth()
@Roles(Role.ADMIN)
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehicles: VehiclesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a vehicle' })
  @ApiOkResponse({ type: VehicleResponseDto })
  async create(@Body() body: CreateVehicleDto): Promise<VehicleResponseDto> {
    const vehicle = await this.vehicles.create(body);
    return toVehicleResponse(vehicle);
  }

  @Get()
  @ApiOperation({ summary: 'List vehicles (optionally filtered by customer)' })
  @ApiQuery({ name: 'customerId', required: false, type: String })
  @ApiOkResponse({ type: [VehicleResponseDto] })
  async findAll(
    @Query('customerId', new ParseUUIDPipe({ optional: true }))
    customerId?: string,
  ): Promise<VehicleResponseDto[]> {
    const vehicles = await this.vehicles.findAll(customerId);
    return vehicles.map(toVehicleResponse);
  }

  @Get('plate/:plate')
  @ApiOperation({ summary: 'Find a vehicle by license plate' })
  @ApiOkResponse({ type: VehicleResponseDto })
  async findByPlate(
    @Param('plate') plate: string,
  ): Promise<VehicleResponseDto> {
    const vehicle = await this.vehicles.findByPlate(plate);
    return toVehicleResponse(vehicle);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a vehicle by ID' })
  @ApiOkResponse({ type: VehicleResponseDto })
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<VehicleResponseDto> {
    const vehicle = await this.vehicles.findById(id);
    return toVehicleResponse(vehicle);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a vehicle' })
  @ApiOkResponse({ type: VehicleResponseDto })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateVehicleDto,
  ): Promise<VehicleResponseDto> {
    const vehicle = await this.vehicles.update(id, body);
    return toVehicleResponse(vehicle);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a vehicle' })
  @ApiNoContentResponse()
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.vehicles.remove(id);
  }
}
