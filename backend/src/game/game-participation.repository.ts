import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { GameParticipation } from './entities/game-participation.entity';

@Injectable()
export class GameParticipationRepository {
  constructor(
    @InjectRepository(GameParticipation)
    private readonly repository: Repository<GameParticipation>,
  ) {}

  async findByGameAndParticipant(
    gameId: string,
    participantId: string,
  ): Promise<GameParticipation | null> {
    return this.repository.findOne({
      where: {
        gameId,
        participantId,
      },
    });
  }

  async findById(id: string): Promise<GameParticipation | null> {
    return this.repository.findOne({
      where: {
        id,
      },
    });
  }

  async save(
    participation: GameParticipation,
  ): Promise<GameParticipation> {
    return this.repository.save(participation);
  }

  async create(
    participationData: Partial<GameParticipation>,
  ): Promise<GameParticipation> {
    const participation = this.repository.create(participationData);

    return this.repository.save(participation);
  }
}
