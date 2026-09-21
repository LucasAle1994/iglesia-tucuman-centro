import { ApiProperty } from '@nestjs/swagger';

export class ParticipantResponseDto {
  @ApiProperty({
    description: 'Identificador único del participante.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  id!: string;

  @ApiProperty({
    description: 'Nombre del participante.',
    example: 'Lucas',
  })
  firstName!: string;

  @ApiProperty({
    description: 'Apellido del participante.',
    example: 'Ale',
  })
  lastName!: string;

  @ApiProperty({
    description: 'Iglesia a la que pertenece el participante.',
    example: 'Iglesia Tucumán Centro',
  })
  church!: string;

  @ApiProperty({
    description: 'Edad del participante.',
    example: 32,
  })
  age!: number;

  @ApiProperty({
    description: 'Número de teléfono del participante.',
    example: '+54 381 555-1234',
  })
  phone!: string;

  @ApiProperty({
    description: 'Correo electrónico del participante.',
    example: 'lucas@example.com',
    format: 'email',
  })
  email!: string;

  @ApiProperty({
    description: 'Fecha de registro del participante.',
    example: '2026-09-20T22:30:00.000Z',
  })
  createdAt!: Date;

  @ApiProperty({
    description: 'Fecha de última actualización del participante.',
    example: '2026-09-20T22:30:00.000Z',
  })
  updatedAt!: Date;
}