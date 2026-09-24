import { ApiProperty } from '@nestjs/swagger';

export class GameQuestionResponseDto {
  @ApiProperty({
    description: 'Identificador de la participación.',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  participationId!: string;

  @ApiProperty({
    description: 'Identificador de la pregunta.',
    example: '550e8400-e29b-41d4-a716-446655440001',
    format: 'uuid',
  })
  questionId!: string;

  @ApiProperty({
    description: 'Texto de la pregunta.',
    example: 'Según el capítulo, ¿qué deseaba Lucifer?',
  })
  question!: string;

  @ApiProperty({
    description: 'Opción A.',
    example: 'Ser un ángel protector de la humanidad.',
  })
  optionA!: string;

  @ApiProperty({
    description: 'Opción B.',
    example: 'Ser adorado y semejante al Altísimo.',
  })
  optionB!: string;

  @ApiProperty({
    description: 'Opción C.',
    example: 'Destruir la Tierra.',
  })
  optionC!: string;

  @ApiProperty({
    description: 'Opción D.',
    example: 'Ser el mensajero principal.',
  })
  optionD!: string;

  @ApiProperty({
    description: 'Orden de la pregunta dentro del concurso.',
    example: 1,
  })
  order!: number;

  @ApiProperty({
    description: 'Cantidad total de preguntas del concurso.',
    example: 24,
  })
  totalQuestions!: number;

  @ApiProperty({
    description:
      'Tiempo máximo disponible para responder la pregunta, en segundos.',
    example: 30,
  })
  timeLimit!: number;

  @ApiProperty({
    description:
      'Fecha y hora del servidor en que comenzó a correr el tiempo de esta pregunta.',
    example: '2026-09-24T01:30:15.000Z',
    format: 'date-time',
  })
  questionStartedAt!: Date;
}
