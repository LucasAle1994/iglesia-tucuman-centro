import { ApiProperty } from '@nestjs/swagger';

export class LoginResponseDto {
  @ApiProperty({
    description: 'Datos básicos del administrador autenticado.',
  })
  admin!: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}