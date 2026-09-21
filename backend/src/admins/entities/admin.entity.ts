import { ApiProperty } from '@nestjs/swagger';

import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../participants/entities/base.entity';


@Entity('admins')
@Index('UQ_ADMINS_EMAIL', ['email'], { unique: true })
export class Admin extends BaseEntity {
  @ApiProperty({
    description: 'Nombre del administrador.',
    example: 'Administrador',
    maxLength: 100,
  })
  @Column({
    name: 'first_name',
    type: 'varchar',
    length: 100,
  })
  firstName!: string;

  @ApiProperty({
    description: 'Apellido del administrador.',
    example: 'Principal',
    maxLength: 100,
  })
  @Column({
    name: 'last_name',
    type: 'varchar',
    length: 100,
  })
  lastName!: string;

  @ApiProperty({
    description: 'Correo electrónico utilizado para acceder al panel administrativo.',
    example: 'admin@iglesiatucumancentro.com',
    format: 'email',
    maxLength: 150,
  })
  @Column({
    type: 'varchar',
    length: 150,
  })
  email!: string;

  @Column({
    name: 'password_hash',
    type: 'varchar',
    length: 255,
    select: false,
  })
  passwordHash!: string;

  @ApiProperty({
    description: 'Indica si el administrador se encuentra habilitado.',
    example: true,
  })
  @Column({
    name: 'is_active',
    type: 'boolean',
    default: true,
  })
  isActive!: boolean;
}