import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { GameController } from './game.controller';
import { Game } from './entities/game.entity';
import { GameAnswer } from './entities/game-answer.entity';
import { GameParticipation } from './entities/game-participation.entity';
import { GameQuestion } from './entities/game-question.entity';
import { GameParticipationRepository } from './game-participation.repository';
import { GameQuestionRepository } from './game-question.repository';
import { GameRepository } from './game.repository';
import { GameService } from './game.service';
import { GameAnswerRepository } from './game-answer.repository';

import { ParticipantModule } from '../participants/participants.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Game,
      GameQuestion,
      GameParticipation,
      GameAnswer,
    ]),
    ParticipantModule,
  ],
  controllers: [GameController],
  providers: [
    GameService,
    GameRepository,
    GameQuestionRepository,
    GameParticipationRepository,
    GameAnswerRepository,
  ],
  exports: [GameService, GameQuestionRepository],
})
export class GameModule {}
