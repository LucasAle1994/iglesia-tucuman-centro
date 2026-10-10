import { ApiProperty } from '@nestjs/swagger';

import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';

import { BaseEntity } from '../../participants/entities/base.entity';
import { Participant } from '../../participants/entities/participant.entity';
import { ParticipationStatus } from './enums/participation-status.enum';
import { Game } from './game.entity';
import { GameAnswer } from './game-answer.entity';

@Entity('game_participations')
@Index('UQ_GAME_PARTICIPATIONS_GAME_PARTICIPANT', ['gameId', 'participantId'], {
  unique: true,
})
export class GameParticipation extends BaseEntity {
  @ApiProperty({
    description: 'Identificador del concurso.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  @Column({
    name: 'game_id',
    type: 'uuid',
  })
  gameId!: string;

  @ManyToOne(() => Game, (game) => game.participations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'game_id' })
  game!: Game;

  @ApiProperty({
    description: 'Identificador del participante.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  @Column({
    name: 'participant_id',
    type: 'uuid',
  })
  participantId!: string;

  @ManyToOne(() => Participant, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'participant_id' })
  participant!: Participant;

  @ApiProperty({
    description: 'Fecha y hora en que el participante inició su participación.',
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
    description:
      'Fecha y hora en que el participante finalizó su participación.',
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
    description: 'Estado de la participación.',
    enum: ParticipationStatus,
    example: ParticipationStatus.ACTIVE,
  })
  @Column({
    name: 'status',
    type: 'enum',
    enum: ParticipationStatus,
    enumName: 'game_participations_status_enum',
    default: ParticipationStatus.ACTIVE,
  })
  status!: ParticipationStatus;

  @ApiProperty({
    description: 'Cantidad de respuestas correctas.',
    example: 18,
  })
  @Column({
    name: 'correct_answers',
    type: 'smallint',
    default: 0,
  })
  correctAnswers!: number;

  @ApiProperty({
    description: 'Cantidad de preguntas respondidas.',
    example: 20,
  })
  @Column({
    name: 'answered_questions',
    type: 'smallint',
    default: 0,
  })
  answeredQuestions!: number;

  @ApiProperty({
    description: 'Tiempo total utilizado por el participante, en milisegundos.',
    example: 480000,
  })
  @Column({
    name: 'used_time',
    type: 'integer',
    default: 0,
  })
  usedTime!: number;

  @OneToMany(() => GameAnswer, (answer) => answer.gameParticipation)
  answers!: GameAnswer[];
}
