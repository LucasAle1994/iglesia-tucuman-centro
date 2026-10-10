import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

import { AdminsService } from '../admins/admins.service';
import { GameQuestionRepository } from '../game/game-question.repository';
import { GameService } from '../game/game.service';
import { gameQuestionsSeed } from './data/game-questions.data';

const EXPECTED_GAME_QUESTIONS_COUNT = 24;

@Injectable()
export class SeederService implements OnModuleInit {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly adminsService: AdminsService,
    private readonly gameService: GameService,
    private readonly gameQuestionRepository: GameQuestionRepository,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedAdmin();
    await this.seedGameQuestions();
  }

  private async seedAdmin(): Promise<void> {
    const email = this.configService
      .getOrThrow<string>('ADMIN_EMAIL')
      .trim()
      .toLowerCase();

    const password =
      this.configService.getOrThrow<string>('ADMIN_PASSWORD');

    const existingAdmin =
      await this.adminsService.findByEmail(email);

    if (existingAdmin) {
      this.logger.log('Administrador inicial ya existe.');
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await this.adminsService.create({
      firstName: 'Administrador',
      lastName: 'Principal',
      email,
      passwordHash,
      isActive: true,
    });

    this.logger.log('Administrador inicial creado correctamente.');
  }

  private async seedGameQuestions(): Promise<void> {
    if (gameQuestionsSeed.length === 0) {
      this.logger.log(
        'No hay preguntas cargadas todavía en game-questions.data.ts, se omite la siembra.',
      );
      return;
    }

    this.validateGameQuestionsSeed();

    const readyGame = await this.gameService.findReadyGame();

    if (!readyGame) {
      this.logger.log(
        'No existe un Game en estado READY; se omite la siembra de preguntas.',
      );
      return;
    }

    const existingQuestionsCount =
      await this.gameQuestionRepository.countByGameId(readyGame.id);

    if (existingQuestionsCount > 0) {
      this.logger.log(
        'El Game READY ya tiene preguntas cargadas, se omite la siembra.',
      );
      return;
    }

    await this.gameQuestionRepository.createMany(
      gameQuestionsSeed.map((questionData) => ({
        ...questionData,
        gameId: readyGame.id,
      })),
    );

    this.logger.log('Preguntas del concurso sembradas correctamente.');
  }

  private validateGameQuestionsSeed(): void {
    if (gameQuestionsSeed.length !== EXPECTED_GAME_QUESTIONS_COUNT) {
      throw new Error(
        `Se esperaban exactamente ${EXPECTED_GAME_QUESTIONS_COUNT} preguntas, se encontraron ${gameQuestionsSeed.length}.`,
      );
    }

    gameQuestionsSeed.forEach((questionData, index) => {
      const {
        question,
        optionA,
        optionB,
        optionC,
        optionD,
        correctOption,
        order,
      } = questionData;

      if (
        !question ||
        !optionA ||
        !optionB ||
        !optionC ||
        !optionD ||
        !correctOption ||
        !order
      ) {
        throw new Error(
          `La pregunta en la posición ${index} de game-questions.data.ts tiene campos faltantes.`,
        );
      }
    });
  }
}