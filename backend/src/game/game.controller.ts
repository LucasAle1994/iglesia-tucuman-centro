import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { GameService } from './game.service';

// Los endpoints del concurso (iniciar, ingresar participante, responder, finalizar, ranking) se implementarán en próximos sprints.
@ApiTags('Game')
@Controller('game')
export class GameController {
  constructor(private readonly gameService: GameService) {}
}
