import {
  ConflictException,
  InternalServerErrorException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { GameStatusResponseDto } from './dto/game-status-response.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { JoinGameResponseDto } from './dto/join-game-response.dto';
import { StartGameParticipationResponseDto } from './dto/start-game-participation-response.dto';
import { GameStatus } from './entities/enums/game-status.enum';
import { Game } from './entities/game.entity';
import { GameParticipationRepository } from './game-participation.repository';
import { GameRepository } from './game.repository';
import { GameQuestionResponseDto } from './dto/game-question-response.dto';
import { GameQuestionRepository } from './game-question.repository';
import { AnswerGameQuestionDto } from './dto/answer-game-question.dto';
import { AnswerGameQuestionResponseDto } from './dto/answer-game-question-response.dto';
import { GameAnswerRepository } from './game-answer.repository';

import { ParticipantService } from '../participants/participants.service';
import { gameQuestionsSeed } from '../seeder/data/game-questions.data';

const EXPECTED_GAME_QUESTIONS_COUNT = 24;

@Injectable()
export class GameService {
  constructor(
    private readonly gameRepository: GameRepository,
    private readonly gameParticipationRepository: GameParticipationRepository,
    private readonly gameQuestionRepository: GameQuestionRepository,
    private readonly gameAnswerRepository: GameAnswerRepository,
    private readonly participantService: ParticipantService,
  ) {}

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
    const game = await this.getCurrentGame();

    if (!game) {
      throw new NotFoundException('No existe ningún concurso registrado.');
    }

    return this.toStatusResponseDto(game);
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
      throw new NotFoundException(
        'No hay ningún concurso en curso para finalizar.',
      );
    }

    runningGame.status = GameStatus.FINISHED;
    runningGame.finishedAt = new Date();

    const game = await this.gameRepository.save(runningGame);

    return this.toStatusResponseDto(game);
  }

  async join(joinGameDto: JoinGameDto): Promise<JoinGameResponseDto> {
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
      throw new ConflictException(
        'El participante ya ingresó a este concurso.',
      );
    }

    const participation = await this.gameParticipationRepository.create({
      gameId: game.id,
      participantId: participant.id,
      startedAt: null,
      finishedAt: null,
      correctAnswers: 0,
      answeredQuestions: 0,
      usedTime: 0,
    });

    return {
      participationId: participation.id,
      gameId: game.id,
      participantId: participant.id,
      gameStatus: game.status,
    };
  }

  async startParticipation(
    participationId: string,
  ): Promise<StartGameParticipationResponseDto> {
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

    if (game.status === GameStatus.READY) {
      throw new ConflictException('El concurso todavía no comenzó.');
    }

    if (game.status === GameStatus.FINISHED) {
      throw new ConflictException('El concurso ya finalizó.');
    }

    if (participation.startedAt) {
      throw new ConflictException(
        'El participante ya comenzó su participación.',
      );
    }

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
    return {
      id: game.id,
      status: game.status,
      startedAt: game.startedAt,
      finishedAt: game.finishedAt,
    };
  }

  async getCurrentQuestion(
    participationId: string,
  ): Promise<GameQuestionResponseDto> {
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

    if (game.status !== GameStatus.RUNNING) {
      throw new ConflictException('El concurso no está actualmente en curso.');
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
      timeLimit: 30,
    };
  }

  async answerQuestion(
    participationId: string,
    answerGameQuestionDto: AnswerGameQuestionDto,
  ): Promise<AnswerGameQuestionResponseDto> {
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

    if (game.status !== GameStatus.RUNNING) {
      throw new ConflictException('El concurso no está actualmente en curso.');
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

    const timeLimit = 30 * 1000;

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

    if (finished) {
      participation.finishedAt = answeredAt;
    }

    await this.gameParticipationRepository.save(participation);

    return {
      participationId: participation.id,
      questionId: question.id,
      isCorrect,
      responseTime,
      answeredQuestions: participation.answeredQuestions,
      correctAnswers: participation.correctAnswers,
      usedTime: participation.usedTime,
      finished,
    };
  }
}
