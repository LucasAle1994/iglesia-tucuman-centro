import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { GameStatus } from './entities/enums/game-status.enum';
import { Game } from './entities/game.entity';

@Injectable()
export class GameRepository {
  constructor(
    @InjectRepository(Game)
    private readonly repository: Repository<Game>,
  ) {}

  async findById(id: string): Promise<Game | null> {
    return this.repository.findOne({
      where: {
        id,
      },
    });
  }

  async findAll(): Promise<Game[]> {
    return this.repository.find();
  }

  async findByStatus(status: GameStatus): Promise<Game | null> {
    return this.repository.findOne({
      where: {
        status,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async save(game: Game): Promise<Game> {
    return this.repository.save(game);
  }

  async create(gameData: Partial<Game>): Promise<Game> {
    const game = this.repository.create(gameData);

    return this.repository.save(game);
  }
}
