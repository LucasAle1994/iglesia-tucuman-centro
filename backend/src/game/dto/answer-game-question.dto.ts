import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';

import { QuestionOption } from '../entities/enums/question-option.enum';

export class AnswerGameQuestionDto {
  @ApiProperty({
    description: 'Identificador de la pregunta que el participante responde.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  questionId!: string;

  @ApiPropertyOptional({
    description:
      'Opción seleccionada por el participante. Puede ser null cuando se agota el tiempo.',
    enum: QuestionOption,
    example: QuestionOption.B,
    nullable: true,
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsEnum(QuestionOption)
  selectedOption!: QuestionOption | null;
}