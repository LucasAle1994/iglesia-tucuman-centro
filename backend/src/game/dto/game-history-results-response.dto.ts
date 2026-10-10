import { ApiProperty } from '@nestjs/swagger';

import { GameRankingEntryDto } from './game-ranking-entry.dto';

export class GameHistoryResultsResponseDto {
  @ApiProperty({ description: 'Identificador del concurso seleccionado.', format: 'uuid' })
  gameId!: string;

  @ApiProperty({ description: 'Indica si los resultados fueron revelados públicamente.' })
  resultsRevealed!: boolean;

  @ApiProperty({
    description: 'Ranking administrativo completo con tiempo de desempate.',
    type: () => GameRankingEntryDto,
    isArray: true,
  })
  ranking!: GameRankingEntryDto[];
}