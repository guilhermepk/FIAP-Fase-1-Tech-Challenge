import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { Customer } from '../domain/customer.entity.js';

export class CreateCustomerDto {
  @ApiProperty({ example: 'Maria Silva' })
  name: string;

  @ApiProperty({
    example: '52998224725',
    description: 'CPF (11 digits) or CNPJ (14 digits), with or without mask',
  })
  document: string;

  @ApiProperty({ example: '(11) 99999-8888' })
  phone: string;

  @ApiPropertyOptional({ example: 'maria@email.com', nullable: true })
  email?: string | null;
}

export class UpdateCustomerDto {
  @ApiPropertyOptional({ example: 'Maria Silva Souza' })
  name?: string;

  @ApiPropertyOptional({
    example: '52998224725',
    description: 'CPF (11 digits) or CNPJ (14 digits), with or without mask',
  })
  document?: string;

  @ApiPropertyOptional({ example: '(11) 98888-7777' })
  phone?: string;

  @ApiPropertyOptional({ example: 'maria.souza@email.com', nullable: true })
  email?: string | null;
}

export class CustomerResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'Maria Silva' })
  name: string;

  @ApiProperty({ example: '52998224725' })
  document: string;

  @ApiProperty({ enum: ['CPF', 'CNPJ'], example: 'CPF' })
  documentType: 'CPF' | 'CNPJ';

  @ApiProperty({ example: '(11) 99999-8888' })
  phone: string;

  @ApiPropertyOptional({ example: 'maria@email.com', nullable: true })
  email: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export function toCustomerResponse(customer: Customer): CustomerResponseDto {
  return {
    id: customer.id,
    name: customer.name,
    document: customer.document.value,
    documentType: customer.document.type,
    phone: customer.phone,
    email: customer.email,
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
  };
}
