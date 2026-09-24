import { ApiProperty } from '@nestjs/swagger';

import { GameStatus } from '../entities/enums/game-status.enum';

export class JoinGameResponseDto {
  @ApiProperty({
    description: 'Identificador único de la participación creada.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  participationId!: string;

  @ApiProperty({
    description: 'Identificador del concurso.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  gameId!: string;

  @ApiProperty({
    description: 'Identificador del participante.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  participantId!: string;

  @ApiProperty({
    description: 'Estado actual del concurso.',
    enum: GameStatus,
    example: GameStatus.READY,
  })
  gameStatus!: GameStatus;
}
