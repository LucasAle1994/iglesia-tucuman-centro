import {
  ConflictException,
  InternalServerErrorException,
  Injectable,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';

import { GameStatusResponseDto } from './dto/game-status-response.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { JoinGameResponseDto } from './dto/join-game-response.dto';
import { StartGameParticipationResponseDto } from './dto/start-game-participation-response.dto';
import { GameStatus } from './entities/enums/game-status.enum';
import { ParticipationStatus } from './entities/enums/participation-status.enum';
import { Game } from './entities/game.entity';
import { GameParticipation } from './entities/game-participation.entity';
import { GameParticipationRepository } from './game-participation.repository';
import { GameRepository } from './game.repository';
import { GameQuestionResponseDto } from './dto/game-question-response.dto';
import { GameQuestionRepository } from './game-question.repository';
import { AnswerGameQuestionDto } from './dto/answer-game-question.dto';
import { AnswerGameQuestionResponseDto } from './dto/answer-game-question-response.dto';
import { GameAnswerRepository } from './game-answer.repository';
import { DisqualifyParticipationResponseDto } from './dto/disqualify-participation-response.dto';
import { GameResultsResponseDto } from './dto/game-results-response.dto';
import { GameRankingEntryDto } from './dto/game-ranking-entry.dto';
import { GamePublicRankingEntryDto } from './dto/game-public-ranking-entry.dto';
import { GameHistoryEntryDto } from './dto/game-history-entry.dto';
import { GameHistoryResultsResponseDto } from './dto/game-history-results-response.dto';
import { ParticipationSessionResponseDto } from './dto/participation-session-response.dto';

import { ParticipantService } from '../participants/participants.service';
import { gameQuestionsSeed } from '../seeder/data/game-questions.data';

const EXPECTED_GAME_QUESTIONS_COUNT = 30;
const GAME_DURATION_MS = 15 * 60 * 1000;
const GAME_DEADLINE_CHECK_INTERVAL_MS = 1000;

@Injectable()
export class GameService implements OnModuleInit, OnModuleDestroy {
  private readonly TIME_LIMIT_SECONDS = 30;
  private deadlineCheckInterval: ReturnType<typeof setInterval> | null = null;
  private deadlineCheckRunning = false;

  constructor(
    private readonly gameRepository: GameRepository,
    private readonly gameParticipationRepository: GameParticipationRepository,
    private readonly gameQuestionRepository: GameQuestionRepository,
    private readonly gameAnswerRepository: GameAnswerRepository,
    private readonly participantService: ParticipantService,
  ) {}

  onModuleInit(): void {
    void this.checkRunningGameDeadline();
    this.deadlineCheckInterval = setInterval(() => {
      void this.checkRunningGameDeadline();
    }, GAME_DEADLINE_CHECK_INTERVAL_MS);
  }

  onModuleDestroy(): void {
    if (this.deadlineCheckInterval) {
      clearInterval(this.deadlineCheckInterval);
      this.deadlineCheckInterval = null;
    }
  }

  async create(): Promise<GameStatusResponseDto> {
    const runningGame = await this.gameRepository.findByStatus(
      GameStatus.RUNNING,
    );

    if (runningGame) {
      throw new ConflictException(
        'Ya existe un concurso en curso, no se puede crear otro.',
      );
    }

    const readyGame = await this.gameRepository.findByStatus(GameStatus.READY);

    if (readyGame) {
      throw new ConflictException(
        'Ya existe un concurso preparado, no se puede crear otro.',
      );
    }

    if (
      gameQuestionsSeed.length !== EXPECTED_GAME_QUESTIONS_COUNT ||
      gameQuestionsSeed.some(
        (question, index) => question.order !== index + 1,
      )
    ) {
      throw new InternalServerErrorException(
        'El seed del concurso debe contener exactamente 24 preguntas ordenadas del 1 al 24.',
      );
    }

    const game = await this.gameRepository.create({
      status: GameStatus.READY,
      startedAt: null,
      finishedAt: null,
      resultsRevealed: false,
      winnerPresentationStartedAt: null,
    });

    await this.gameQuestionRepository.createMany(
      gameQuestionsSeed.map((question) => ({
        ...question,
        gameId: game.id,
      })),
    );

    return this.toStatusResponseDto(game);
  }

  async getStatus(): Promise<GameStatusResponseDto> {
    let game = await this.getCurrentGame();

    if (!game) {
      throw new NotFoundException('No existe ningún concurso registrado.');
    }

    if (await this.finalizeIfExpired(game, Date.now())) {
      game = (await this.gameRepository.findById(game.id)) ?? game;
    }

    return this.toStatusResponseDto(game);
  }

  
  async getPlayButtonStatus(): Promise<{ enabled: boolean }> {
    const game = await this.getCurrentGame();

    return {
      enabled: game?.playButtonEnabled ?? false,
    };
  }

  async setPlayButtonStatus(
    enabled: boolean,
  ): Promise<{ enabled: boolean }> {
    const game = await this.getCurrentGame();

    if (!game) {
      throw new NotFoundException(
        'No existe ningún concurso preparado.',
      );
    }

    game.playButtonEnabled = enabled;

    await this.gameRepository.save(game);

    return { enabled: game.playButtonEnabled };
  }


  async revealResults(): Promise<GameStatusResponseDto> {
    const game = await this.getCurrentGame();

    if (!game) {
      throw new NotFoundException('No existe ningún concurso registrado.');
    }

    if (game.status !== GameStatus.FINISHED) {
      throw new ConflictException(
        'Los resultados solo pueden revelarse cuando el concurso finalizó.',
      );
    }

    if (!game.resultsRevealed) {
      game.resultsRevealed = true;
      await this.gameRepository.save(game);
    }

    return this.toStatusResponseDto(game);
  }

  async startWinnerPresentation(gameId: string): Promise<GameStatusResponseDto> {
    const game = await this.gameRepository.findById(gameId);

    if (!game) {
      throw new NotFoundException('El concurso indicado no existe.');
    }

    if (game.status !== GameStatus.FINISHED || !game.resultsRevealed) {
      throw new ConflictException(
        'La presentación solo puede iniciarse después de revelar resultados de un concurso finalizado.',
      );
    }

    if (!game.finishedAt) {
      throw new ConflictException(
        'No se puede iniciar la presentación sin una fecha de finalización del concurso.',
      );
    }

    if ((await this.calculateRanking(game.id)).length === 0) {
      throw new ConflictException(
        'No hay participantes elegibles para presentar.',
      );
    }

    const presentationTimestampIsValid =
      game.winnerPresentationStartedAt !== null &&
      game.winnerPresentationStartedAt.getTime() >= game.finishedAt.getTime();

    if (!presentationTimestampIsValid) {
      await this.gameRepository.startWinnerPresentationIfNotStarted(
        game.id,
        new Date(Math.max(Date.now(), game.finishedAt.getTime())),
      );
    }

    const updatedGame = await this.gameRepository.findById(game.id);
    return this.toStatusResponseDto(updatedGame ?? game);
  }

  async getHistory(): Promise<GameHistoryEntryDto[]> {
    const games = await this.gameRepository.findAll();
    return games.map((game) => ({
      id: game.id,
      status: game.status,
      createdAt: game.createdAt,
      startedAt: game.startedAt,
      finishedAt: game.finishedAt,
      resultsRevealed: game.resultsRevealed,
    }));
  }

  async getHistoryResults(gameId: string): Promise<GameHistoryResultsResponseDto> {
    const game = await this.gameRepository.findById(gameId);

    if (!game) {
      throw new NotFoundException('El concurso indicado no existe.');
    }

    if (game.status !== GameStatus.FINISHED) {
      throw new ConflictException(
        'El ranking histórico solo está disponible para concursos finalizados.',
      );
    }

    return {
      gameId: game.id,
      resultsRevealed: game.resultsRevealed,
      ranking: await this.calculateRanking(game.id),
    };
  }

  async getResults(): Promise<GameResultsResponseDto> {
    const game = await this.getCurrentGame();

    if (!game) {
      throw new NotFoundException('No existe ningún concurso registrado.');
    }

    if (game.status !== GameStatus.FINISHED || !game.resultsRevealed) {
      return { gameId: game.id, resultsRevealed: false };
    }

    const ranking = await this.calculateRanking(game.id);
    return {
      gameId: game.id,
      resultsRevealed: true,
      ranking: ranking.slice(0, 3).map<GamePublicRankingEntryDto>(
        ({ position, publicName, correctAnswers }) => ({
          position,
          publicName,
          correctAnswers,
        }),
      ),
    };
  }

  async findReadyGame(): Promise<Game | null> {
    return this.gameRepository.findByStatus(GameStatus.READY);
  }

  async start(): Promise<GameStatusResponseDto> {
    const runningGame = await this.gameRepository.findByStatus(
      GameStatus.RUNNING,
    );

    if (runningGame) {
      throw new ConflictException('Ya existe un concurso en curso.');
    }

    const readyGame = await this.gameRepository.findByStatus(GameStatus.READY);

    if (!readyGame) {
      throw new NotFoundException(
        'No hay ningún concurso preparado para iniciar.',
      );
    }

    readyGame.status = GameStatus.RUNNING;
    readyGame.startedAt = new Date();

    const game = await this.gameRepository.save(readyGame);

    return this.toStatusResponseDto(game);
  }

  async finish(): Promise<GameStatusResponseDto> {
    const runningGame = await this.gameRepository.findByStatus(
      GameStatus.RUNNING,
    );

    if (!runningGame) {
      const currentGame = await this.getCurrentGame();
      if (currentGame?.status === GameStatus.FINISHED) {
        return this.toStatusResponseDto(currentGame);
      }

      throw new NotFoundException(
        'No hay ningún concurso en curso para finalizar.',
      );
    }

    await this.finalizeGame(runningGame.id, new Date());
    const game = (await this.gameRepository.findById(runningGame.id)) ?? {
      ...runningGame,
      status: GameStatus.FINISHED,
      finishedAt: new Date(),
    };

    return this.toStatusResponseDto(game);
  }

  async join(joinGameDto: JoinGameDto): Promise<JoinGameResponseDto> {
    const requestReceivedAt = Date.now();
    const email = joinGameDto.email.trim().toLowerCase();

    const participant = await this.participantService.findByEmail(email);

    if (!participant) {
      throw new NotFoundException(
        'No existe un participante registrado con este correo electrónico.',
      );
    }

    const game = await this.getCurrentGame();

    if (!game) {
      throw new NotFoundException('No existe ningún concurso registrado.');
    }

    await this.assertGameTimeRemaining(game, requestReceivedAt);

    if (game.status === GameStatus.FINISHED) {
      throw new ConflictException(
        'El concurso ya finalizó, no es posible ingresar.',
      );
    }

    const existingParticipation =
      await this.gameParticipationRepository.findByGameAndParticipant(
        game.id,
        participant.id,
      );

    if (existingParticipation) {
      return {
        participationId: existingParticipation.id,
        gameId: existingParticipation.gameId,
        participantId: existingParticipation.participantId,
        gameStatus: game.status,
      };
    }

    await this.assertGameTimeRemaining(game, Date.now());

    let participation: GameParticipation;
    try {
      participation = await this.gameParticipationRepository.create({
        gameId: game.id,
        participantId: participant.id,
        status: ParticipationStatus.ACTIVE,
        startedAt: null,
        finishedAt: null,
        correctAnswers: 0,
        answeredQuestions: 0,
        usedTime: 0,
      });
    } catch (error) {
      const existingAfterConflict =
        await this.gameParticipationRepository.findByGameAndParticipant(
          game.id,
          participant.id,
        );

      if (!existingAfterConflict) {
        throw error;
      }

      participation = existingAfterConflict;
    }

    return {
      participationId: participation.id,
      gameId: game.id,
      participantId: participant.id,
      gameStatus: game.status,
    };
  }

  async getParticipationSession(
    participationId: string,
  ): Promise<ParticipationSessionResponseDto> {
    const participation =
      await this.gameParticipationRepository.findById(participationId);

    if (!participation) {
      throw new NotFoundException('La participación indicada no existe.');
    }

    let game = await this.gameRepository.findById(participation.gameId);

    if (!game) {
      throw new NotFoundException(
        'No existe el concurso asociado a esta participación.',
      );
    }

    if (await this.finalizeIfExpired(game, Date.now())) {
      game = (await this.gameRepository.findById(game.id)) ?? game;
    }

    return {
      participationId: participation.id,
      gameId: game.id,
      gameStatus: game.status,
      participationStatus: participation.status,
      startedAt: participation.startedAt,
    };
  }

  async startParticipation(
    participationId: string,
  ): Promise<StartGameParticipationResponseDto> {
    const requestReceivedAt = Date.now();
    const participation =
      await this.gameParticipationRepository.findById(participationId);

    if (!participation) {
      throw new NotFoundException('La participación indicada no existe.');
    }

    const game = await this.gameRepository.findById(participation.gameId);

    if (!game) {
      throw new NotFoundException(
        'No existe el concurso asociado a esta participación.',
      );
    }

    await this.assertGameTimeRemaining(game, requestReceivedAt);

    if (game.status === GameStatus.READY) {
      throw new ConflictException('El concurso todavía no comenzó.');
    }

    if (game.status === GameStatus.FINISHED) {
      throw new ConflictException('El concurso ya finalizó.');
    }

    if (participation.status !== ParticipationStatus.ACTIVE) {
      throw new ConflictException(
        'La participación ya no puede iniciar porque no está activa.',
      );
    }

    if (participation.startedAt) {
      throw new ConflictException(
        'El participante ya comenzó su participación.',
      );
    }

    await this.assertGameTimeRemaining(game, Date.now());

    participation.startedAt = new Date();

    const savedParticipation =
      await this.gameParticipationRepository.save(participation);

    return {
      participationId: savedParticipation.id,
      gameId: savedParticipation.gameId,
      participantId: savedParticipation.participantId,
      startedAt: savedParticipation.startedAt as Date,
      gameStatus: game.status,
    };
  }

  async disqualifyParticipation(
    participationId: string,
  ): Promise<DisqualifyParticipationResponseDto> {
    const participation =
      await this.gameParticipationRepository.findById(participationId);

    if (!participation) {
      throw new NotFoundException('La participación indicada no existe.');
    }

    if (participation.status === ParticipationStatus.FINISHED) {
      return {
        participationId: participation.id,
        status: participation.status,
        finishedAt: participation.finishedAt,
      };
    }

    if (participation.status === ParticipationStatus.DISQUALIFIED) {
      return {
        participationId: participation.id,
        status: participation.status,
        finishedAt: participation.finishedAt,
      };
    }

    participation.status = ParticipationStatus.DISQUALIFIED;
    participation.finishedAt = new Date();

    await this.gameParticipationRepository.save(participation);
    await this.finishGameIfNoActiveParticipants(
      participation.gameId,
      participation.finishedAt ?? new Date(),
    );

    return {
      participationId: participation.id,
      status: participation.status,
      finishedAt: participation.finishedAt,
    };
  }

  private async finishGameIfNoActiveParticipants(
    gameId: string,
    finishedAt: Date,
  ): Promise<void> {
    const activeParticipants =
      await this.gameRepository.countActiveParticipationsByGameId(gameId);

    if (activeParticipants > 0) {
      return;
    }

    await this.finalizeGame(gameId, finishedAt);
  }

  private async finalizeGame(gameId: string, finishedAt: Date): Promise<void> {
    await this.gameRepository.finishIfRunning(gameId, finishedAt);
  }

  private async finalizeIfExpired(game: Game, checkedAt: number): Promise<boolean> {
    if (game.status !== GameStatus.RUNNING || !game.startedAt) {
      return false;
    }

    const deadline = game.startedAt.getTime() + GAME_DURATION_MS;
    if (checkedAt < deadline) {
      return false;
    }

    await this.finalizeGame(game.id, new Date(deadline));
    return true;
  }

  private async assertGameTimeRemaining(
    game: Game,
    checkedAt: number,
  ): Promise<void> {
    if (await this.finalizeIfExpired(game, checkedAt)) {
      throw new ConflictException('El tiempo general del concurso finalizó.');
    }
  }

  private async checkRunningGameDeadline(): Promise<void> {
    if (this.deadlineCheckRunning) {
      return;
    }

    this.deadlineCheckRunning = true;
    try {
      const runningGame = await this.gameRepository.findByStatus(
        GameStatus.RUNNING,
      );
      if (runningGame) {
        await this.finalizeIfExpired(runningGame, Date.now());
      }
    } catch {
      // A later check retries transient database failures.
    } finally {
      this.deadlineCheckRunning = false;
    }
  }

  private async getCurrentGame(): Promise<Game | null> {
    const runningGame = await this.gameRepository.findByStatus(
      GameStatus.RUNNING,
    );

    if (runningGame) {
      return runningGame;
    }

    const readyGame = await this.gameRepository.findByStatus(GameStatus.READY);

    if (readyGame) {
      return readyGame;
    }

    return this.gameRepository.findByStatus(GameStatus.FINISHED);
  }

  private toStatusResponseDto(game: Game): GameStatusResponseDto {
    const deadline = game.startedAt
      ? game.startedAt.getTime() + GAME_DURATION_MS
      : null;

    return {
      id: game.id,
      status: game.status,
      startedAt: game.startedAt,
      finishedAt: game.finishedAt,
      resultsRevealed: game.resultsRevealed,
      winnerPresentationStartedAt: game.winnerPresentationStartedAt,
      winnerPresentationElapsedMs: game.winnerPresentationStartedAt
        ? Math.max(0, Date.now() - game.winnerPresentationStartedAt.getTime())
        : 0,
      remainingTimeMs:
        game.status === GameStatus.RUNNING && deadline !== null
          ? Math.max(0, deadline - Date.now())
          : 0,
    };
  }

  private async calculateRanking(gameId: string): Promise<GameRankingEntryDto[]> {
    const rankingRows =
      await this.gameParticipationRepository.findRankingRowsByGameId(gameId);

    return rankingRows
      .sort(
        (left, right) =>
          right.correctAnswers - left.correctAnswers ||
          left.usedTime - right.usedTime,
      )
      .map((row, index) => ({
        position: index + 1,
        publicName: `${row.firstName} ${row.lastName}`.trim(),
        correctAnswers: row.correctAnswers,
        usedTime: row.usedTime,
      }));
  }

  async getCurrentQuestion(
    participationId: string,
  ): Promise<GameQuestionResponseDto> {
    const requestReceivedAt = Date.now();
    const participation =
      await this.gameParticipationRepository.findById(participationId);

    if (!participation) {
      throw new NotFoundException('La participación indicada no existe.');
    }

    const game = await this.gameRepository.findById(participation.gameId);

    if (!game) {
      throw new NotFoundException(
        'No existe el concurso asociado a esta participación.',
      );
    }

    await this.assertGameTimeRemaining(game, requestReceivedAt);

    if (game.status !== GameStatus.RUNNING) {
      throw new ConflictException('El concurso no está actualmente en curso.');
    }

    if (participation.status !== ParticipationStatus.ACTIVE) {
      throw new ConflictException(
        'La participación no puede continuar porque no está activa.',
      );
    }

    if (!participation.startedAt) {
      throw new ConflictException('La participación todavía no comenzó.');
    }

    const nextOrder = participation.answeredQuestions + 1;

    const question = await this.gameQuestionRepository.findByGameAndOrder(
      game.id,
      nextOrder,
    );

    if (!question) {
      throw new NotFoundException(
        'No existe una pregunta pendiente para esta participación.',
      );
    }

    await this.assertGameTimeRemaining(game, Date.now());

    const totalQuestions = await this.gameQuestionRepository.countByGameId(
      game.id,
    );

    let questionStartedAt: Date;

    if (question.order === 1) {
      questionStartedAt = participation.startedAt;
    } else {
      const previousQuestion =
        await this.gameQuestionRepository.findByGameAndOrder(
          game.id,
          question.order - 1,
        );

      if (!previousQuestion) {
        throw new ConflictException(
          'No se pudo determinar la pregunta anterior.',
        );
      }

      const previousAnswer =
        await this.gameAnswerRepository.findByParticipationAndQuestion(
          participation.id,
          previousQuestion.id,
        );

      if (!previousAnswer) {
        throw new ConflictException(
          'No se pudo determinar el inicio de la pregunta actual.',
        );
      }

      if (!previousAnswer.answeredAt) {
        throw new ConflictException(
          'La respuesta anterior no tiene registrada la fecha de respuesta.',
        );
      }

      questionStartedAt = previousAnswer.answeredAt;
    }

    await this.assertGameTimeRemaining(game, Date.now());

    return {
      participationId: participation.id,
      questionId: question.id,
      question: question.question,
      optionA: question.optionA,
      optionB: question.optionB,
      optionC: question.optionC,
      optionD: question.optionD,
      order: question.order,
      totalQuestions,
      questionStartedAt,
      timeLimit: this.TIME_LIMIT_SECONDS,
    };
  }

  async answerQuestion(
    participationId: string,
    answerGameQuestionDto: AnswerGameQuestionDto,
  ): Promise<AnswerGameQuestionResponseDto> {
    const requestReceivedAt = Date.now();
    const participation =
      await this.gameParticipationRepository.findById(participationId);

    if (!participation) {
      throw new NotFoundException('La participación indicada no existe.');
    }

    const game = await this.gameRepository.findById(participation.gameId);

    if (!game) {
      throw new NotFoundException(
        'No existe el concurso asociado a esta participación.',
      );
    }

    await this.assertGameTimeRemaining(game, requestReceivedAt);

    if (game.status !== GameStatus.RUNNING) {
      throw new ConflictException('El concurso no está actualmente en curso.');
    }

    if (participation.status !== ParticipationStatus.ACTIVE) {
      throw new ConflictException(
        'La participación no puede responder porque no está activa.',
      );
    }

    if (!participation.startedAt) {
      throw new ConflictException('La participación todavía no comenzó.');
    }

    const question = await this.gameQuestionRepository.findById(
      answerGameQuestionDto.questionId,
    );

    if (!question) {
      throw new NotFoundException('La pregunta indicada no existe.');
    }

    if (question.gameId !== game.id) {
      throw new ConflictException(
        'La pregunta no pertenece al concurso de esta participación.',
      );
    }

    const expectedOrder = participation.answeredQuestions + 1;

    if (question.order !== expectedOrder) {
      throw new ConflictException(
        'La pregunta indicada no corresponde a la pregunta actual.',
      );
    }

    const existingAnswer =
      await this.gameAnswerRepository.findByParticipationAndQuestion(
        participation.id,
        question.id,
      );

    if (existingAnswer) {
      throw new ConflictException('Esta pregunta ya fue respondida.');
    }

    const timeLimit = this.TIME_LIMIT_SECONDS * 1000;

    let questionStartTime: number;

    if (question.order === 1) {
      questionStartTime = participation.startedAt.getTime();
    } else {
      const previousQuestion =
        await this.gameQuestionRepository.findByGameAndOrder(
          game.id,
          question.order - 1,
        );

      if (!previousQuestion) {
        throw new ConflictException(
          'No se pudo determinar la pregunta anterior.',
        );
      }

      const previousAnswer =
        await this.gameAnswerRepository.findByParticipationAndQuestion(
          participation.id,
          previousQuestion.id,
        );

      if (!previousAnswer) {
        throw new ConflictException(
          'No se pudo determinar el inicio de la pregunta actual.',
        );
      }

      if (!previousAnswer.answeredAt) {
        throw new ConflictException(
          'La respuesta anterior no tiene registrada la fecha de respuesta.',
        );
      }

      questionStartTime = previousAnswer.answeredAt.getTime();
    }

    const now = Date.now();

    const elapsedTime = now - questionStartTime;

    if (elapsedTime < 0) {
      throw new ConflictException('La pregunta todavía no está disponible.');
    }

    /**
     * Si pasaron los 30 segundos, la pregunta se considera
     * automáticamente no respondida.
     *
     * El timeout se fija exactamente en questionStartTime + 30s
     * para que la demora de red no afecte el tiempo utilizado.
     */
    const timedOut = elapsedTime >= timeLimit;

    if (!timedOut && answerGameQuestionDto.selectedOption === null) {
      throw new ConflictException(
        'La pregunta todavía tiene tiempo disponible para responder.',
      );
    }

    const responseTime = timedOut ? timeLimit : elapsedTime;

    const answeredAt = timedOut
      ? new Date(questionStartTime + timeLimit)
      : new Date(now);

    const isCorrect =
      !timedOut &&
      answerGameQuestionDto.selectedOption !== null &&
      question.correctOption === answerGameQuestionDto.selectedOption;

    await this.assertGameTimeRemaining(game, Date.now());

    await this.gameAnswerRepository.create({
      gameParticipationId: participation.id,
      gameQuestionId: question.id,
      selectedOption: timedOut ? null : answerGameQuestionDto.selectedOption,
      isCorrect,
      answeredAt,
      responseTime,
    });

    participation.answeredQuestions += 1;

    if (isCorrect) {
      participation.correctAnswers += 1;
    }

    participation.usedTime += responseTime;

    const totalQuestions = await this.gameQuestionRepository.countByGameId(
      game.id,
    );

    const finished = participation.answeredQuestions >= totalQuestions;
    let nextQuestion: GameQuestionResponseDto | null = null;

    if (finished) {
      participation.status = ParticipationStatus.FINISHED;
      participation.finishedAt = answeredAt;
    } else {
      const nextQuestionEntity = await this.gameQuestionRepository.findByGameAndOrder(
        game.id,
        participation.answeredQuestions + 1,
      );

      if (!nextQuestionEntity) {
        throw new NotFoundException(
          'No existe una pregunta pendiente para esta participación.',
        );
      }

      nextQuestion = {
        participationId: participation.id,
        questionId: nextQuestionEntity.id,
        question: nextQuestionEntity.question,
        optionA: nextQuestionEntity.optionA,
        optionB: nextQuestionEntity.optionB,
        optionC: nextQuestionEntity.optionC,
        optionD: nextQuestionEntity.optionD,
        order: nextQuestionEntity.order,
        totalQuestions,
        questionStartedAt: answeredAt,
        timeLimit: this.TIME_LIMIT_SECONDS,
      };
    }

    await this.gameParticipationRepository.save(participation);

    if (finished) {
      await this.finishGameIfNoActiveParticipants(game.id, answeredAt);
    }

    return {
      participationId: participation.id,
      questionId: question.id,
      isCorrect,
      responseTime,
      answeredQuestions: participation.answeredQuestions,
      correctAnswers: participation.correctAnswers,
      usedTime: participation.usedTime,
      finished,
      nextQuestion,
    };
  }
}
