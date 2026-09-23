import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { GameController } from './game.controller';
import { Game } from './entities/game.entity';
import { GameAnswer } from './entities/game-answer.entity';
import { GameParticipation } from './entities/game-participation.entity';
import { GameQuestion } from './entities/game-question.entity';
import { GameRepository } from './game.repository';
import { GameService } from './game.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Game,
      GameQuestion,
      GameParticipation,
      GameAnswer,
    ]),
  ],
  controllers: [GameController],
  providers: [GameService, GameRepository],
  exports: [GameService],
})
export class GameModule {}
