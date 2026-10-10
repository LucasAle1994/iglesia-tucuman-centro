import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { GameStatus } from './entities/enums/game-status.enum';
import { ParticipationStatus } from './entities/enums/participation-status.enum';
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
    return this.repository.find({ order: { createdAt: 'DESC' } });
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

  async finishIfRunning(id: string, finishedAt: Date): Promise<boolean> {
    const result = await this.repository
      .createQueryBuilder()
      .update(Game)
      .set({ status: GameStatus.FINISHED, finishedAt })
      .where('id = :id', { id })
      .andWhere('status = :status', { status: GameStatus.RUNNING })
      .execute();

    return (result.affected ?? 0) > 0;
  }

  async startWinnerPresentationIfNotStarted(
    id: string,
    startedAt: Date,
  ): Promise<boolean> {
    const result = await this.repository
      .createQueryBuilder()
      .update(Game)
      .set({ winnerPresentationStartedAt: startedAt })
      .where('id = :id', { id })
      .andWhere('status = :status', { status: GameStatus.FINISHED })
      .andWhere('results_revealed = true')
      .andWhere('finished_at IS NOT NULL')
      .andWhere(
        '(winner_presentation_started_at IS NULL OR winner_presentation_started_at < finished_at)',
      )
      .execute();

    return (result.affected ?? 0) > 0;
  }

  async create(gameData: Partial<Game>): Promise<Game> {
    const game = this.repository.create(gameData);

    return this.repository.save(game);
  }

  async findByIdWithParticipations(id: string): Promise<Game | null> {
    return this.repository.findOne({
      where: {
        id,
      },
      relations: {
        participations: true,
      },
    });
  }

  async countActiveParticipationsByGameId(gameId: string): Promise<number> {
    return this.repository
      .createQueryBuilder('game')
      .leftJoin('game.participations', 'participation')
      .where('game.id = :gameId', { gameId })
      .andWhere('participation.status = :status', {
        status: ParticipationStatus.ACTIVE,
      })
      .getCount();
  }
}
