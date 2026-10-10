import { ApiProperty } from '@nestjs/swagger';

import { Column, Entity, OneToMany } from 'typeorm';

import { BaseEntity } from '../../participants/entities/base.entity';
import { GameStatus } from './enums/game-status.enum';
import { GameQuestion } from './game-question.entity';
import { GameParticipation } from './game-participation.entity';

@Entity('games')
export class Game extends BaseEntity {
  @ApiProperty({
    description: 'Estado actual del concurso.',
    enum: GameStatus,
    example: GameStatus.READY,
  })
  @Column({
    type: 'enum',
    enum: GameStatus,
    enumName: 'games_status_enum',
    default: GameStatus.READY,
  })
  status!: GameStatus;

  @ApiProperty({
    description: 'Fecha y hora en que el administrador inició el concurso.',
    example: '2026-09-20T22:30:00.000Z',
    nullable: true,
  })
  @Column({
    name: 'started_at',
    type: 'timestamptz',
    nullable: true,
  })
  startedAt!: Date | null;

  @ApiProperty({
    description: 'Fecha y hora en que finalizó el concurso.',
    example: '2026-09-20T22:42:00.000Z',
    nullable: true,
  })
  @Column({
    name: 'finished_at',
    type: 'timestamptz',
    nullable: true,
  })
  finishedAt!: Date | null;

  @ApiProperty({
    description: 'Indica si los resultados fueron revelados por administración.',
    example: false,
    default: false,
  })
  @Column({
    name: 'results_revealed',
    type: 'boolean',
    default: false,
  })
  resultsRevealed!: boolean;

  @ApiProperty({
    description: 'Fecha y hora en que administración inició la presentación de ganadores.',
    example: '2026-10-09T22:30:00.000Z',
    nullable: true,
  })
  @Column({
    name: 'winner_presentation_started_at',
    type: 'timestamptz',
    nullable: true,
  })
  winnerPresentationStartedAt!: Date | null;

    @ApiProperty({
    description: 'Indica si el botón JUGAR está visible en la landing.',
    example: false,
    default: false,
  })
  @Column({
    name: 'play_button_enabled',
    type: 'boolean',
    default: false,
  })
  playButtonEnabled!: boolean;

  @OneToMany(() => GameQuestion, (question) => question.game)
  questions!: GameQuestion[];

  @OneToMany(() => GameParticipation, (participation) => participation.game)
  participations!: GameParticipation[];
}
