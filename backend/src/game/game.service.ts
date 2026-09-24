import {
  ConflictException,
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

import { ParticipantService } from '../participants/participants.service';

// La lógica de preguntas, respuestas y ranking se implementará en próximos sprints.
@Injectable()
export class GameService {
  constructor(
    private readonly gameRepository: GameRepository,
    private readonly gameParticipationRepository: GameParticipationRepository,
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

    const readyGame = await this.gameRepository.findByStatus(
      GameStatus.READY,
    );

    if (readyGame) {
      throw new ConflictException(
        'Ya existe un concurso preparado, no se puede crear otro.',
      );
    }

    const game = await this.gameRepository.create({
      status: GameStatus.READY,
      startedAt: null,
      finishedAt: null,
    });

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

    const readyGame = await this.gameRepository.findByStatus(
      GameStatus.READY,
    );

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

    const readyGame = await this.gameRepository.findByStatus(
      GameStatus.READY,
    );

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
}
