import { ApiProperty } from '@nestjs/swagger';

export class GamePublicRankingEntryDto {
  @ApiProperty({ description: 'Puesto del participante en el ranking.', example: 1 })
  position!: number;

  @ApiProperty({ description: 'Nombre público del participante.', example: 'Ana Pérez' })
  publicName!: string;

  @ApiProperty({ description: 'Cantidad de respuestas correctas.', example: 22 })
  correctAnswers!: number;
}