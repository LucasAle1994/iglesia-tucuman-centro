import { ApiProperty } from '@nestjs/swagger';

import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateParticipantDto {
  @ApiProperty({
    description: 'Nombre del participante.',
    example: 'Lucas',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  firstName!: string;

  @ApiProperty({
    description: 'Apellido del participante.',
    example: 'Ale',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  lastName!: string;

  @ApiProperty({
    description: 'Iglesia a la que pertenece el participante.',
    example: 'Iglesia Tucumán Centro',
    minLength: 2,
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(150)
  church!: string;

  @ApiProperty({
    description: 'Edad del participante.',
    example: 32,
    minimum: 1,
    maximum: 120,
  })
  @IsInt()
  @Min(1)
  @Max(120)
  age!: number;

  @ApiProperty({
    description: 'Número de teléfono del participante.',
    example: '+54 381 555-1234',
    minLength: 8,
    maxLength: 20,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(20)
  phone!: string;

  @ApiProperty({
    description: 'Correo electrónico del participante.',
    example: 'lucas@example.com',
    format: 'email',
    maxLength: 150,
  })
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(150)
  email!: string;
}