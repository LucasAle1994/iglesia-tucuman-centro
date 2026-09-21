import { ApiProperty } from '@nestjs/swagger';

import {  Column, Entity, Index } from 'typeorm';
import { BaseEntity } from './base.entity';


@Entity('participants')
@Index('UQ_PARTICIPANTS_EMAIL', ['email'], { unique: true })
export class Participant extends BaseEntity {
  @ApiProperty({
    description: 'Nombre del participante.',
    example: 'Lucas',
    maxLength: 100,
  })
  @Column({
    name: 'first_name',
    type: 'varchar',
    length: 100,
  })
  firstName!: string;

  @ApiProperty({
    description: 'Apellido del participante.',
    example: 'Ale',
    maxLength: 100,
  })
  @Column({
    name: 'last_name',
    type: 'varchar',
    length: 100,
  })
  lastName!: string;

  @ApiProperty({
    description: 'Iglesia a la que pertenece el participante.',
    example: 'Iglesia Tucumán Centro',
    maxLength: 150,
  })
  @Column({
    type: 'varchar',
    length: 150,
  })
  church!: string;

  @ApiProperty({
    description: 'Edad del participante.',
    example: 32,
    minimum: 1,
    maximum: 120,
  })
  @Column({
    type: 'smallint',
  })
  age!: number;

  @ApiProperty({
    description: 'Número de teléfono del participante.',
    example: '+54 381 555-1234',
    maxLength: 20,
  })
  @Column({
    type: 'varchar',
    length: 20,
  })
  phone!: string;

  @ApiProperty({
    description: 'Correo electrónico del participante.',
    example: 'lucas@example.com',
    format: 'email',
    maxLength: 150,
  })
  @Column({
    type: 'varchar',
    length: 150,
  })
  email!: string;
}