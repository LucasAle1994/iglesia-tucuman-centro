import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ParticipationStatus } from './entities/enums/participation-status.enum';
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

  async findByGameId(gameId: string): Promise<GameParticipation[]> {
    return this.repository.find({
      where: {
        gameId,
      },
      order: {
        createdAt: 'ASC',
      },
    });
  }

  async countActiveByGameId(gameId: string): Promise<number> {
    return this.repository.count({
      where: {
        gameId,
        status: ParticipationStatus.ACTIVE,
      },
    });
  }

  async findRankingRowsByGameId(
    gameId: string,
  ): Promise<
    Array<{
      correctAnswers: number;
      usedTime: number;
      firstName: string;
      lastName: string;
    }>
  > {
    return this.repository
      .createQueryBuilder('participation')
      .innerJoin('participation.participant', 'participant')
      .select('participation.correctAnswers', 'correctAnswers')
      .addSelect('participation.usedTime', 'usedTime')
      .addSelect('participant.firstName', 'firstName')
      .addSelect('participant.lastName', 'lastName')
      .where('participation.gameId = :gameId', { gameId })
      .andWhere('participation.status != :status', {
        status: ParticipationStatus.DISQUALIFIED,
      })
      .getRawMany();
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
