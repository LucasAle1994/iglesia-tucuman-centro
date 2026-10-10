import { ApiProperty } from '@nestjs/swagger';

import { ParticipationStatus } from '../entities/enums/participation-status.enum';

export class DisqualifyParticipationResponseDto {
  @ApiProperty({
    description: 'Identificador de la participación.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  participationId!: string;

  @ApiProperty({
    description: 'Estado final de la participación.',
    enum: ParticipationStatus,
    example: ParticipationStatus.DISQUALIFIED,
  })
  status!: ParticipationStatus;

  @ApiProperty({
    description: 'Fecha y hora en que la participación fue descalificada.',
    example: '2026-09-20T22:42:00.000Z',
    nullable: true,
  })
  finishedAt!: Date | null;
}
