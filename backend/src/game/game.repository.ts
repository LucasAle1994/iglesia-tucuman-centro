import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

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
}
