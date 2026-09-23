import { ApiProperty } from '@nestjs/swagger';

import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { BaseEntity } from '../../participants/entities/base.entity';
import { QuestionOption } from './enums/question-option.enum';
import { GameParticipation } from './game-participation.entity';
import { GameQuestion } from './game-question.entity';

@Entity('game_answers')
@Index(
  'UQ_GAME_ANSWERS_PARTICIPATION_QUESTION',
  ['gameParticipationId', 'gameQuestionId'],
  { unique: true },
)
export class GameAnswer extends BaseEntity {
  @ApiProperty({
    description: 'Identificador de la participación.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  @Column({
    name: 'game_participation_id',
    type: 'uuid',
  })
  gameParticipationId!: string;

  @ManyToOne(() => GameParticipation, (participation) => participation.answers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'game_participation_id' })
  gameParticipation!: GameParticipation;

  @ApiProperty({
    description: 'Identificador de la pregunta respondida.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  @Column({
    name: 'game_question_id',
    type: 'uuid',
  })
  gameQuestionId!: string;

  @ManyToOne(() => GameQuestion, (question) => question.answers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'game_question_id' })
  gameQuestion!: GameQuestion;

  @ApiProperty({
    description:
      'Opción seleccionada por el participante. Nulo si la pregunta quedó sin responder.',
    enum: QuestionOption,
    example: QuestionOption.A,
    nullable: true,
  })
  @Column({
    name: 'selected_option',
    type: 'enum',
    enum: QuestionOption,
    nullable: true,
  })
  selectedOption!: QuestionOption | null;

  @ApiProperty({
    description: 'Indica si la respuesta seleccionada fue correcta.',
    example: true,
  })
  @Column({
    name: 'is_correct',
    type: 'boolean',
    default: false,
  })
  isCorrect!: boolean;

  @ApiProperty({
    description: 'Fecha y hora en que se respondió la pregunta.',
    example: '2026-09-20T22:31:15.000Z',
    nullable: true,
  })
  @Column({
    name: 'answered_at',
    type: 'timestamptz',
    nullable: true,
  })
  answeredAt!: Date | null;

  @ApiProperty({
    description:
      'Tiempo utilizado para responder la pregunta, en milisegundos (ej. 12245 = 12.245 segundos).',
    example: 12245,
    nullable: true,
  })
  @Column({
    name: 'response_time',
    type: 'integer',
    nullable: true,
  })
  responseTime!: number | null;
}
