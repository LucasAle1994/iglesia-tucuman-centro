import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { GamePublicRankingEntryDto } from './game-public-ranking-entry.dto';

export class GameResultsResponseDto {
  @ApiProperty({ description: 'Identificador del concurso actual.', format: 'uuid' })
  gameId!: string;

  @ApiProperty({ description: 'Indica si los resultados fueron revelados.' })
  resultsRevealed!: boolean;

  @ApiPropertyOptional({
    description: 'Ranking público; solo se incluye después de la revelación.',
    type: () => GamePublicRankingEntryDto,
    isArray: true,
  })
  ranking?: GamePublicRankingEntryDto[];
}