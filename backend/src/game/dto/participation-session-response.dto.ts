import { ApiProperty } from '@nestjs/swagger';

import { GameStatus } from '../entities/enums/game-status.enum';
import { ParticipationStatus } from '../entities/enums/participation-status.enum';

export class ParticipationSessionResponseDto {
  @ApiProperty({ description: 'Identificador de la participación.', format: 'uuid' })
  participationId!: string;

  @ApiProperty({ description: 'Identificador del concurso asociado.', format: 'uuid' })
  gameId!: string;

  @ApiProperty({ description: 'Estado actual del concurso.', enum: GameStatus })
  gameStatus!: GameStatus;

  @ApiProperty({ description: 'Estado de la participación.', enum: ParticipationStatus })
  participationStatus!: ParticipationStatus;

  @ApiProperty({ description: 'Fecha de inicio de la participación.', nullable: true })
  startedAt!: Date | null;
}