import { Injectable } from '@nestjs/common';

import { GameRepository } from './game.repository';

// La lógica del concurso (iniciar, responder, finalizar, ranking) se implementará en próximos sprints.
@Injectable()
export class GameService {
  constructor(private readonly gameRepository: GameRepository) {}
}
