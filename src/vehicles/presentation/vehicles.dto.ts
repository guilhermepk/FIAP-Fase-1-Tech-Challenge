import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { Vehicle } from '../domain/vehicle.entity.js';

export class CreateVehicleDto {
  @ApiProperty({
    example: 'ABC1D23',
    description: 'Brazilian plate (old AAA0000 or Mercosul AAA0A00)',
  })
  plate: string;

  @ApiProperty({ example: 'Toyota' })
  brand: string;

  @ApiProperty({ example: 'Corolla' })
  model: string;

  @ApiProperty({ example: 2023 })
  year: number;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  customerId: string;
}

export class UpdateVehicleDto {
  @ApiPropertyOptional({
    example: 'ABC1D23',
    description: 'Brazilian plate (old AAA0000 or Mercosul AAA0A00)',
  })
  plate?: string;

  @ApiPropertyOptional({ example: 'Toyota' })
  brand?: string;

  @ApiPropertyOptional({ example: 'Corolla Cross' })
  model?: string;

  @ApiPropertyOptional({ example: 2024 })
  year?: number;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440000' })
  customerId?: string;
}

export class VehicleResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440001' })
  id: string;

  @ApiProperty({ example: 'ABC1D23' })
  plate: string;

  @ApiProperty({ enum: ['OLD', 'MERCOSUL'], example: 'MERCOSUL' })
  plateFormat: 'OLD' | 'MERCOSUL';

  @ApiProperty({ example: 'Toyota' })
  brand: string;

  @ApiProperty({ example: 'Corolla' })
  model: string;

  @ApiProperty({ example: 2023 })
  year: number;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  customerId: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export function toVehicleResponse(vehicle: Vehicle): VehicleResponseDto {
  return {
    id: vehicle.id,
    plate: vehicle.plate.value,
    plateFormat: vehicle.plate.format,
    brand: vehicle.brand,
    model: vehicle.model,
    year: vehicle.year,
    customerId: vehicle.customerId,
    createdAt: vehicle.createdAt,
    updatedAt: vehicle.updatedAt,
  };
}
