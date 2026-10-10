import { ApiProperty } from '@nestjs/swagger';

import { GameStatus } from '../entities/enums/game-status.enum';

export class GameHistoryEntryDto {
  @ApiProperty({ description: 'Identificador del concurso.', format: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'Estado del concurso.', enum: GameStatus })
  status!: GameStatus;

  @ApiProperty({ description: 'Fecha de creación del concurso.' })
  createdAt!: Date;

  @ApiProperty({ description: 'Fecha de inicio.', nullable: true })
  startedAt!: Date | null;

  @ApiProperty({ description: 'Fecha de finalización.', nullable: true })
  finishedAt!: Date | null;

  @ApiProperty({ description: 'Indica si los resultados fueron revelados.' })
  resultsRevealed!: boolean;
}