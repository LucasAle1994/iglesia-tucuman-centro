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
import { QuestionOption } from './enums/question-option.enum';
import { Game } from './game.entity';
import { GameAnswer } from './game-answer.entity';

@Entity('game_questions')
@Index('UQ_GAME_QUESTIONS_GAME_ORDER', ['gameId', 'order'], { unique: true })
export class GameQuestion extends BaseEntity {
  @ApiProperty({
    description: 'Identificador del concurso al que pertenece la pregunta.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  @Column({
    name: 'game_id',
    type: 'uuid',
  })
  gameId!: string;

  @ManyToOne(() => Game, (game) => game.questions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'game_id' })
  game!: Game;

  @ApiProperty({
    description: 'Enunciado de la pregunta.',
    example: '¿En qué libro de la Biblia se encuentra el Sermón del Monte?',
  })
  @Column({
    type: 'text',
  })
  question!: string;

  @ApiProperty({
    description: 'Texto de la opción A.',
    example: 'Mateo',
    maxLength: 255,
  })
  @Column({
    name: 'option_a',
    type: 'varchar',
    length: 255,
  })
  optionA!: string;

  @ApiProperty({
    description: 'Texto de la opción B.',
    example: 'Marcos',
    maxLength: 255,
  })
  @Column({
    name: 'option_b',
    type: 'varchar',
    length: 255,
  })
  optionB!: string;

  @ApiProperty({
    description: 'Texto de la opción C.',
    example: 'Lucas',
    maxLength: 255,
  })
  @Column({
    name: 'option_c',
    type: 'varchar',
    length: 255,
  })
  optionC!: string;

  @ApiProperty({
    description: 'Texto de la opción D.',
    example: 'Juan',
    maxLength: 255,
  })
  @Column({
    name: 'option_d',
    type: 'varchar',
    length: 255,
  })
  optionD!: string;

  @ApiProperty({
    description: 'Opción correcta de la pregunta.',
    enum: QuestionOption,
    example: QuestionOption.A,
  })
  @Column({
    name: 'correct_option',
    type: 'enum',
    enum: QuestionOption,
  })
  correctOption!: QuestionOption;

  @ApiProperty({
    description: 'Orden de la pregunta dentro del concurso (1 a 24).',
    example: 1,
  })
  @Column({
    type: 'smallint',
  })
  order!: number;

  @OneToMany(() => GameAnswer, (answer) => answer.gameQuestion)
  answers!: GameAnswer[];
}
