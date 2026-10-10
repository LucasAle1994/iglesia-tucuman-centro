import { ApiProperty } from '@nestjs/swagger';

import { GameStatus } from '../entities/enums/game-status.enum';

export class GameStatusResponseDto {
  @ApiProperty({
    description: 'Identificador único del concurso.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  id!: string;

  @ApiProperty({
    description: 'Estado actual del concurso.',
    enum: GameStatus,
    example: GameStatus.READY,
  })
  status!: GameStatus;

  @ApiProperty({
    description: 'Fecha y hora en que se inició el concurso.',
    example: '2026-09-20T22:30:00.000Z',
    nullable: true,
  })
  startedAt!: Date | null;

  @ApiProperty({
    description: 'Fecha y hora en que finalizó el concurso.',
    example: '2026-09-20T22:42:00.000Z',
    nullable: true,
  })
  finishedAt!: Date | null;

  @ApiProperty({
    description:
      'Tiempo restante del concurso calculado por el servidor, en milisegundos.',
    example: 582000,
  })
  remainingTimeMs!: number;

  @ApiProperty({
    description: 'Indica si el administrador reveló los resultados.',
    example: false,
  })
  resultsRevealed!: boolean;

  @ApiProperty({
    description: 'Inicio persistido de la presentación de ganadores, si fue iniciada.',
    example: '2026-10-09T22:30:00.000Z',
    nullable: true,
  })
  winnerPresentationStartedAt!: Date | null;

  @ApiProperty({
    description: 'Tiempo transcurrido de la presentación, calculado por el servidor, en milisegundos.',
    example: 7200,
  })
  winnerPresentationElapsedMs!: number;
}
