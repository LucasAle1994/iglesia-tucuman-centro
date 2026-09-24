import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { GameStatusResponseDto } from './dto/game-status-response.dto';
import { GameStatus } from './entities/enums/game-status.enum';
import { Game } from './entities/game.entity';
import { GameRepository } from './game.repository';

// La lógica de preguntas, respuestas, participantes y ranking se implementará en próximos sprints.
@Injectable()
export class GameService {
  constructor(private readonly gameRepository: GameRepository) {}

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
