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
}
