import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { GameQuestion } from './entities/game-question.entity';

@Injectable()
export class GameQuestionRepository {
  constructor(
    @InjectRepository(GameQuestion)
    private readonly repository: Repository<GameQuestion>,
  ) {}

  async countByGameId(gameId: string): Promise<number> {
    return this.repository.count({
      where: {
        gameId,
      },
    });
  }

  async createMany(
    questionsData: Partial<GameQuestion>[],
  ): Promise<GameQuestion[]> {
    const questions = this.repository.create(questionsData);

    return this.repository.save(questions);
  }

  async findByGameAndOrder(
    gameId: string,
    order: number,
  ): Promise<GameQuestion | null> {
    return this.repository.findOne({
      where: {
        gameId,
        order,
      },
    });
  }
  async findById(id: string): Promise<GameQuestion | null> {
  return this.repository.findOne({
    where: {
      id,
    },
  });
}
}
