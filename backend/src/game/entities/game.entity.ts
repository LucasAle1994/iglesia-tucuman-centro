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

  @OneToMany(() => GameQuestion, (question) => question.game)
  questions!: GameQuestion[];

  @OneToMany(() => GameParticipation, (participation) => participation.game)
  participations!: GameParticipation[];
}
