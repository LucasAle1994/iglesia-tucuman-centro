jest.mock('../src/game/game-answer.repository', () => ({
  GameAnswerRepository: class GameAnswerRepository {},
}));
jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));
jest.mock('../src/game/game-question.repository', () => ({
  GameQuestionRepository: class GameQuestionRepository {},
}));
jest.mock('../src/game/game.repository', () => ({
  GameRepository: class GameRepository {},
}));
jest.mock('../src/participants/participants.service', () => ({
  ParticipantService: class ParticipantService {},
}));
jest.mock('../src/auth/guards/jwt-auth.guard', () => ({
  JwtAuthGuard: class JwtAuthGuard {},
}));

import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { AnswerGameQuestionDto } from '../src/game/dto/answer-game-question.dto';
import { Game } from '../src/game/entities/game.entity';
import { GameQuestion } from '../src/game/entities/game-question.entity';
import { GameStatus } from '../src/game/entities/enums/game-status.enum';
import { ParticipationStatus } from '../src/game/entities/enums/participation-status.enum';
import { QuestionOption } from '../src/game/entities/enums/question-option.enum';
import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard';
import { GameAnswerRepository } from '../src/game/game-answer.repository';
import { GameController } from '../src/game/game.controller';
import { GameParticipationRepository } from '../src/game/game-participation.repository';
import { GameQuestionRepository } from '../src/game/game-question.repository';
import { GameRepository } from '../src/game/game.repository';
import { GameService } from '../src/game/game.service';

import { ParticipantService } from '../src/participants/participants.service';
import { gameQuestionsSeed } from '../src/seeder/data/game-questions.data';

describe('Game deadline answer rejection (e2e)', () => {
  let app: INestApplication<App>;
  let game: Game | null;
  let games: Game[];
  let participation: Record<string, any> | null;
  let insertedAnswers: Record<string, any>[];
  let rankingRows: Array<Record<string, any>>;
  let createdParticipationsCount: number;
  let gameService: GameService;

  const gameId = '11111111-1111-4111-8111-111111111111';
  const participantId = '22222222-2222-4222-8222-222222222222';
  const participationId = '33333333-3333-4333-8333-333333333333';
  const questionId = '44444444-4444-4444-8444-444444444444';

  beforeEach(async () => {
    game = null;
    games = [];
    participation = null;
    insertedAnswers = [];
    rankingRows = [];
    createdParticipationsCount = 0;

    const gameRepository = {
      findById: jest.fn(async (id: string) => games.find((item) => item.id === id) ?? null),
      findByStatus: jest.fn(async (status: GameStatus) =>
        [...games].reverse().find((item) => item.status === status) ?? null,
      ),
      findAll: jest.fn(async () => [...games].reverse()),
      create: jest.fn(async (data: Partial<Game>) => {
        const id = games.length === 0
          ? gameId
          : '55555555-5555-4555-8555-555555555555';
        game = Object.assign(new Game(), data, { id, createdAt: new Date() });
        games.push(game);
        return game;
      }),
      save: jest.fn(async (entity: Game) => {
        game = entity;
        const savedIndex = games.findIndex((item) => item.id === entity.id);
        if (savedIndex >= 0) {
          games[savedIndex] = entity;
        }
        return entity;
      }),
      finishIfRunning: jest.fn(async (id: string, finishedAt: Date) => {
        const targetGame = games.find((item) => item.id === id);
        if (!targetGame || targetGame.status !== GameStatus.RUNNING) {
          return false;
        }

        targetGame.status = GameStatus.FINISHED;
        targetGame.finishedAt = finishedAt;
        game = targetGame;
        return true;
      }),
      startWinnerPresentationIfNotStarted: jest.fn(
        async (id: string, startedAt: Date) => {
          const targetGame = games.find((item) => item.id === id);
          if (
            !targetGame ||
            targetGame.status !== GameStatus.FINISHED ||
            !targetGame.resultsRevealed ||
            targetGame.winnerPresentationStartedAt
          ) {
            return false;
          }

          targetGame.winnerPresentationStartedAt = startedAt;
          game = targetGame;
          return true;
        },
      ),
      countActiveParticipationsByGameId: jest.fn(async () =>
        participation?.status === ParticipationStatus.ACTIVE ? 1 : 0,
      ),
    };

    const gameParticipationRepository = {
      findById: jest.fn(async (id: string) =>
        participation?.id === id ? participation : null,
      ),
      findByGameAndParticipant: jest.fn(async (requestedGameId: string, requestedParticipantId: string) =>
        participation?.gameId === requestedGameId &&
        participation.participantId === requestedParticipantId
          ? participation
          : null,
      ),
      create: jest.fn(async (data: Record<string, any>) => {
        createdParticipationsCount += 1;
        participation = {
          ...data,
          id: participationId,
          participantId,
          gameId,
        };
        return participation;
      }),
      save: jest.fn(async (entity: Record<string, any>) => {
        participation = entity;
        return entity;
      }),
      findRankingRowsByGameId: jest.fn(async (requestedGameId: string) =>
        requestedGameId === gameId
          ? rankingRows
              .filter((row) => row.status !== ParticipationStatus.DISQUALIFIED)
              .map(({ status: _status, ...row }) => row)
          : [],
      ),
    };

    const question = {
      ...gameQuestionsSeed[0],
      id: questionId,
      gameId,
    } as GameQuestion;
    const secondQuestion = {
      ...gameQuestionsSeed[1],
      id: '66666666-6666-4666-8666-666666666666',
      gameId,
    } as GameQuestion;

    const gameQuestionRepository = {
      createMany: jest.fn(async () => undefined),
      findByGameAndOrder: jest.fn(async (_id: string, order: number) =>
        order === question.order
          ? question
          : order === secondQuestion.order
            ? secondQuestion
            : null,
      ),
      findById: jest.fn(async (id: string) =>
        id === questionId
          ? question
          : id === secondQuestion.id
            ? secondQuestion
            : null,
      ),
      countByGameId: jest.fn(async () => gameQuestionsSeed.length),
    };

    const gameAnswerRepository = {
      findByParticipationAndQuestion: jest.fn(async (participationId: string, questionId: string) =>
        insertedAnswers.find(
          (answer) =>
            answer.gameParticipationId === participationId &&
            answer.gameQuestionId === questionId,
        ) ?? null,
      ),
      create: jest.fn(async (data: Record<string, any>) => {
        insertedAnswers.push(data);
        return data;
      }),
    };

    const moduleBuilder = Test.createTestingModule({
      controllers: [GameController],
      providers: [
        GameService,
        { provide: GameRepository, useValue: gameRepository },
        {
          provide: GameParticipationRepository,
          useValue: gameParticipationRepository,
        },
        { provide: GameQuestionRepository, useValue: gameQuestionRepository },
        { provide: GameAnswerRepository, useValue: gameAnswerRepository },
        {
          provide: ParticipantService,
          useValue: {
            findByEmail: jest.fn(async () => ({ id: participantId })),
          },
        },
      ],
    });
    moduleBuilder.overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true });
    const moduleFixture: TestingModule = await moduleBuilder.compile();

    gameService = moduleFixture.get(GameService);
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('rejects a late answer, inserts none, and keeps the game finished', async () => {
    await gameService.create();
    await gameService.start();
    await gameService.join({ email: 'participant@example.com' });
    await gameService.startParticipation(participationId);

    const currentQuestion = await gameService.getCurrentQuestion(participationId);
    expect(currentQuestion.questionId).toBe(questionId);
    expect(insertedAnswers).toHaveLength(0);

    game!.startedAt = new Date(Date.now() - 10 * 60 * 1000 - 1);

    const answer: AnswerGameQuestionDto = {
      questionId,
      selectedOption: QuestionOption.B,
    };

    await request(app.getHttpServer())
      .post(`/game/participations/${participationId}/answer`)
      .send(answer)
      .expect(409);

    expect(insertedAnswers).toHaveLength(0);

    const statusAfterDeadline = await gameService.getStatus();
    expect(statusAfterDeadline.status).toBe(GameStatus.FINISHED);

    await request(app.getHttpServer())
      .post(`/game/participations/${participationId}/answer`)
      .send(answer)
      .expect(409);

    expect(insertedAnswers).toHaveLength(0);
    expect(game?.status).toBe(GameStatus.FINISHED);
  });

  it('recovers the existing waiting/question session without resetting its timer or duplicating participation', async () => {
    await gameService.create();
    await gameService.start();

    const firstJoin = await request(app.getHttpServer())
      .post('/game/join')
      .send({ email: 'participant@example.com' })
      .expect(201);
    const repeatedJoin = await request(app.getHttpServer())
      .post('/game/join')
      .send({ email: 'participant@example.com' })
      .expect(201);

    expect(repeatedJoin.body.participationId).toBe(firstJoin.body.participationId);
    expect(createdParticipationsCount).toBe(1);

    const waitingRecovery = await request(app.getHttpServer())
      .get(`/game/participations/${participationId}/session`)
      .expect(200);
    expect(waitingRecovery.body.participationStatus).toBe(ParticipationStatus.ACTIVE);
    expect(waitingRecovery.body.gameStatus).toBe(GameStatus.RUNNING);
    expect(waitingRecovery.body.startedAt).toBeNull();

    await gameService.startParticipation(participationId);
    const startedAt = participation?.startedAt;
    const activeRecovery = await request(app.getHttpServer())
      .get(`/game/participations/${participationId}/session`)
      .expect(200);
    expect(new Date(activeRecovery.body.startedAt).getTime()).toBe(startedAt?.getTime());

    const firstQuestion = await request(app.getHttpServer())
      .get(`/game/participations/${participationId}/question`)
      .expect(200);
    expect(firstQuestion.body.order).toBe(1);
    expect(new Date(firstQuestion.body.questionStartedAt).getTime()).toBe(startedAt?.getTime());

    await request(app.getHttpServer())
      .post(`/game/participations/${participationId}/answer`)
      .send({ questionId, selectedOption: QuestionOption.B })
      .expect(200);

    const recoveredQuestion = await request(app.getHttpServer())
      .get(`/game/participations/${participationId}/question`)
      .expect(200);
    expect(recoveredQuestion.body.order).toBe(2);
    expect(new Date(recoveredQuestion.body.questionStartedAt).getTime()).toBe(
      insertedAnswers[0].answeredAt.getTime(),
    );

    await gameService.disqualifyParticipation(participationId);
    const disqualifiedRecovery = await request(app.getHttpServer())
      .get(`/game/participations/${participationId}/session`)
      .expect(200);
    expect(disqualifiedRecovery.body.participationStatus).toBe(
      ParticipationStatus.DISQUALIFIED,
    );
  });

  it('returns the finished participant state during session recovery', async () => {
    await gameService.create();
    await gameService.start();
    await gameService.join({ email: 'participant@example.com' });
    await gameService.startParticipation(participationId);
    participation!.status = ParticipationStatus.FINISHED;
    participation!.finishedAt = new Date();

    const response = await request(app.getHttpServer())
      .get(`/game/participations/${participationId}/session`)
      .expect(200);

    expect(response.body.participationStatus).toBe(ParticipationStatus.FINISHED);
    expect(response.body.gameStatus).toBe(GameStatus.RUNNING);
  });

  it('returns the finished contest state when a participant reconnects after closure', async () => {
    await gameService.create();
    await gameService.start();
    await gameService.join({ email: 'participant@example.com' });
    await gameService.startParticipation(participationId);
    await gameService.finish();

    const response = await request(app.getHttpServer())
      .get(`/game/participations/${participationId}/session`)
      .expect(200);

    expect(response.body.participationStatus).toBe(ParticipationStatus.ACTIVE);
    expect(response.body.gameStatus).toBe(GameStatus.FINISHED);
  });

  it('keeps results hidden until reveal, then returns a public ordered ranking', async () => {
    await gameService.create();
    await gameService.start();

    rankingRows = [
      {
        status: ParticipationStatus.FINISHED,
        firstName: 'Empate',
        lastName: 'Lento',
        correctAnswers: 20,
        usedTime: 10000,
        email: 'hidden@example.com',
        age: 39,
      },
      {
        status: ParticipationStatus.ACTIVE,
        firstName: 'Empate',
        lastName: 'Rápido',
        correctAnswers: 20,
        usedTime: 7000,
        email: 'private@example.com',
        age: 40,
      },
      {
        status: ParticipationStatus.FINISHED,
        firstName: 'Segundo',
        lastName: 'Lugar',
        correctAnswers: 19,
        usedTime: 6000,
        email: 'second@example.com',
        age: 52,
      },
      {
        status: ParticipationStatus.FINISHED,
        firstName: 'Cuarto',
        lastName: 'Puesto',
        correctAnswers: 18,
        usedTime: 8000,
        email: 'fourth@example.com',
        age: 29,
      },
      {
        status: ParticipationStatus.DISQUALIFIED,
        firstName: 'No',
        lastName: 'Elegible',
        correctAnswers: 24,
        usedTime: 1,
        email: 'excluded@example.com',
        age: 30,
      },
    ];

    await request(app.getHttpServer())
      .get('/game/results')
      .expect(200)
      .expect(({ body }) => {
        expect(body.resultsRevealed).toBe(false);
        expect(body).not.toHaveProperty('ranking');
      });

    await request(app.getHttpServer())
      .post('/game/reveal-results')
      .expect(409);

    expect(game?.resultsRevealed).toBe(false);

    await gameService.finish();

    await request(app.getHttpServer())
      .post('/game/reveal-results')
      .expect(200)
      .expect(({ body }) => {
        expect(body.resultsRevealed).toBe(true);
        expect(game?.resultsRevealed).toBe(true);
      });

    await request(app.getHttpServer())
      .post('/game/reveal-results')
      .expect(200);

    await request(app.getHttpServer())
      .get('/game/results')
      .expect(200)
      .expect(({ body }) => {
        expect(body.resultsRevealed).toBe(true);
        expect(body.ranking).toEqual([
          { position: 1, publicName: 'Empate Rápido', correctAnswers: 20 },
          { position: 2, publicName: 'Empate Lento', correctAnswers: 20 },
          { position: 3, publicName: 'Segundo Lugar', correctAnswers: 19 },
        ]);
        for (const row of body.ranking) {
          expect(Object.keys(row).sort()).toEqual(
            ['correctAnswers', 'position', 'publicName'].sort(),
          );
          expect(row).not.toHaveProperty('email');
          expect(row).not.toHaveProperty('age');
        }
      });

    const historyResults = await request(app.getHttpServer())
      .get(`/game/history/${gameId}/results`)
      .expect(200);
    expect(historyResults.body.ranking).toHaveLength(4);
    expect(historyResults.body.ranking[0].usedTime).toBe(7000);
    expect(historyResults.body.resultsRevealed).toBe(true);

    const presentationStart = await request(app.getHttpServer())
      .post(`/game/${gameId}/present-winners`)
      .expect(200);
    expect(presentationStart.body.winnerPresentationStartedAt).toBeTruthy();

    const repeatedPresentationStart = await request(app.getHttpServer())
      .post(`/game/${gameId}/present-winners`)
      .expect(200);
    expect(repeatedPresentationStart.body.winnerPresentationStartedAt).toBe(
      presentationStart.body.winnerPresentationStartedAt,
    );

    const polledStatus = await request(app.getHttpServer())
      .get('/game/status')
      .expect(200);
    expect(polledStatus.body.winnerPresentationStartedAt).toBeTruthy();
  });

  it.each([0, 1, 2])(
    'returns exactly %i available public ranking places',
    async (eligibleCount) => {
      await gameService.create();
      await gameService.start();
      await gameService.finish();
      await gameService.revealResults();

      rankingRows = Array.from({ length: eligibleCount }, (_, index) => ({
        status: ParticipationStatus.FINISHED,
        firstName: `Participante ${index + 1}`,
        lastName: 'Prueba',
        correctAnswers: 10 - index,
        usedTime: 20000 + index,
      }));

      const response = await request(app.getHttpServer())
        .get('/game/results')
        .expect(200);

      expect(response.body.ranking).toHaveLength(eligibleCount);
      expect(response.body.ranking.map((entry: { position: number }) => entry.position)).toEqual(
        Array.from({ length: eligibleCount }, (_, index) => index + 1),
      );
    },
  );

  it('does not start an empty winner presentation', async () => {
    await gameService.create();
    await gameService.start();
    await gameService.finish();
    await gameService.revealResults();

    await request(app.getHttpServer())
      .post(`/game/${gameId}/present-winners`)
      .expect(409);

    expect(game?.winnerPresentationStartedAt).toBeNull();
  });

  it('returns full historic rankings by the selected contest id', async () => {
    await gameService.create();
    await gameService.start();
    await gameService.finish();

    rankingRows = [
      {
        status: ParticipationStatus.FINISHED,
        firstName: 'Histórico',
        lastName: 'Real',
        correctAnswers: 12,
        usedTime: 45000,
      },
    ];

    const selectedRanking = await request(app.getHttpServer())
      .get(`/game/history/${gameId}/results`)
      .expect(200);

    expect(selectedRanking.body.gameId).toBe(gameId);
    expect(selectedRanking.body.resultsRevealed).toBe(false);
    expect(selectedRanking.body.ranking).toEqual([
      {
        position: 1,
        publicName: 'Histórico Real',
        correctAnswers: 12,
        usedTime: 45000,
      },
    ]);
  });

  it('preserves previous contest results when a new contest is created', async () => {
    await gameService.create();
    await gameService.start();
    await gameService.finish();
    rankingRows = [
      {
        status: ParticipationStatus.FINISHED,
        firstName: 'Anterior',
        lastName: 'Ganador',
        correctAnswers: 17,
        usedTime: 39000,
      },
    ];

    const newGame = await gameService.create();
    expect(newGame.id).not.toBe(gameId);
    expect((await gameService.getHistory()).map((item) => item.id)).toEqual([
      newGame.id,
      gameId,
    ]);

    const previousRanking = await gameService.getHistoryResults(gameId);
    expect(previousRanking.ranking).toEqual([
      {
        position: 1,
        publicName: 'Anterior Ganador',
        correctAnswers: 17,
        usedTime: 39000,
      },
    ]);
  });

  it('excludes disqualified participations in the production ranking query', async () => {
    const queryBuilder = {
      innerJoin: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getRawMany: jest.fn().mockResolvedValue([]),
    };
    const participationRepository = new GameParticipationRepository({
      createQueryBuilder: jest.fn(() => queryBuilder),
    } as never);

    await participationRepository.findRankingRowsByGameId(gameId);

    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      'participation.status != :status',
      { status: ParticipationStatus.DISQUALIFIED },
    );
    expect(queryBuilder.select).toHaveBeenCalledWith(
      'participation.correctAnswers',
      'correctAnswers',
    );
    expect(queryBuilder.addSelect).not.toHaveBeenCalledWith(
      expect.stringContaining('email'),
      expect.anything(),
    );
  });
});