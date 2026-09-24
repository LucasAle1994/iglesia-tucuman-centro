import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { GameAnswer } from './entities/game-answer.entity';

@Injectable()
export class GameAnswerRepository {
  constructor(
    @InjectRepository(GameAnswer)
    private readonly repository: Repository<GameAnswer>,
  ) {}

  async findByParticipationAndQuestion(
    gameParticipationId: string,
    gameQuestionId: string,
  ): Promise<GameAnswer | null> {
    return this.repository.findOne({
      where: {
        gameParticipationId,
        gameQuestionId,
      },
    });
  }

  async create(
    answerData: Partial<GameAnswer>,
  ): Promise<GameAnswer> {
    const answer = this.repository.create(answerData);

    return this.repository.save(answer);
  }
}