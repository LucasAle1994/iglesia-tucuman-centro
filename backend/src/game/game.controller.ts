import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { GameStatusResponseDto } from './dto/game-status-response.dto';
import { GameService } from './game.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

// Los endpoints de preguntas, respuestas, participantes y ranking se implementarán en próximos sprints.
@ApiTags('Game')
@Controller('game')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Crear el concurso',
    description:
      'Crea un nuevo concurso en estado READY. Requiere autenticación de administrador.',
  })
  @ApiCreatedResponse({
    description: 'Concurso creado correctamente.',
    type: GameStatusResponseDto,
  })
  @ApiConflictResponse({
    description: 'Ya existe un concurso preparado o en curso.',
  })
  @ApiUnauthorizedResponse({
    description:
      'El token de autenticación no es válido o no fue proporcionado.',
  })
  async create(): Promise<GameStatusResponseDto> {
    return this.gameService.create();
  }

  @Get('status')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Consultar el estado del concurso',
    description: 'Obtiene el estado actual del concurso Cuenta Regresiva.',
  })
  @ApiOkResponse({
    description: 'Estado del concurso obtenido correctamente.',
    type: GameStatusResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'No existe ningún concurso registrado.',
  })
  async getStatus(): Promise<GameStatusResponseDto> {
    return this.gameService.getStatus();
  }

  @Post('start')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Iniciar el concurso',
    description:
      'Inicia un concurso en estado READY. Requiere autenticación de administrador.',
  })
  @ApiOkResponse({
    description: 'Concurso iniciado correctamente.',
    type: GameStatusResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'No hay ningún concurso preparado para iniciar.',
  })
  @ApiConflictResponse({
    description: 'Ya existe un concurso en curso.',
  })
  @ApiUnauthorizedResponse({
    description:
      'El token de autenticación no es válido o no fue proporcionado.',
  })
  async start(): Promise<GameStatusResponseDto> {
    return this.gameService.start();
  }

  @Post('finish')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Finalizar el concurso',
    description:
      'Finaliza el concurso en curso. Requiere autenticación de administrador.',
  })
  @ApiOkResponse({
    description: 'Concurso finalizado correctamente.',
    type: GameStatusResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'No hay ningún concurso en curso para finalizar.',
  })
  @ApiUnauthorizedResponse({
    description:
      'El token de autenticación no es válido o no fue proporcionado.',
  })
  async finish(): Promise<GameStatusResponseDto> {
    return this.gameService.finish();
  }
}
