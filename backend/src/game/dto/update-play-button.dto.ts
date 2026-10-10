
import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdatePlayButtonDto {
  @ApiProperty({
    description: 'Indica si el botón JUGAR debe mostrarse en la landing.',
    example: true,
  })
  @IsBoolean()
  enabled!: boolean;
}
