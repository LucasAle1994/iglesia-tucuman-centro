import { ApiProperty } from '@nestjs/swagger';

import { GameQuestionResponseDto } from './game-question-response.dto';

export class AnswerGameQuestionResponseDto {
  @ApiProperty({
    description: 'Identificador de la participación.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  participationId!: string;

  @ApiProperty({
    description: 'Identificador de la pregunta respondida.',
    example: '550e8400-e29b-41d4-a716-446655440001',
    format: 'uuid',
  })
  questionId!: string;

  @ApiProperty({
    description: 'Indica si la respuesta seleccionada fue correcta.',
    example: true,
  })
  isCorrect!: boolean;

  @ApiProperty({
    description: 'Tiempo utilizado para responder, expresado en milisegundos.',
    example: 12450,
  })
  responseTime!: number;

  @ApiProperty({
    description: 'Cantidad de preguntas respondidas hasta el momento.',
    example: 1,
  })
  answeredQuestions!: number;

  @ApiProperty({
    description: 'Cantidad de respuestas correctas acumuladas.',
    example: 1,
  })
  correctAnswers!: number;

  @ApiProperty({
    description: 'Tiempo total utilizado acumulado, expresado en milisegundos.',
    example: 12450,
  })
  usedTime!: number;

  @ApiProperty({
    description: 'Indica si esta fue la última pregunta del concurso.',
    example: false,
  })
  finished!: boolean;

  @ApiProperty({
    description: 'Siguiente pregunta disponible, o null si la participación terminó.',
    type: () => GameQuestionResponseDto,
    nullable: true,
  })
  nextQuestion!: GameQuestionResponseDto | null;
}