import { ApiProperty } from '@nestjs/swagger';

export class GameRankingEntryDto {
  @ApiProperty({ description: 'Puesto del participante en el ranking.', example: 1 })
  position!: number;

  @ApiProperty({ description: 'Nombre público del participante.', example: 'Ana Pérez' })
  publicName!: string;

  @ApiProperty({ description: 'Cantidad de respuestas correctas.', example: 22 })
  correctAnswers!: number;

  @ApiProperty({
    description: 'Tiempo total registrado para desempate, en milisegundos.',
    example: 188400,
  })
  usedTime!: number;
}