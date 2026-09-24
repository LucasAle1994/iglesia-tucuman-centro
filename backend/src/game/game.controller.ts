import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { GameStatusResponseDto } from './dto/game-status-response.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { JoinGameResponseDto } from './dto/join-game-response.dto';
import { StartGameParticipationResponseDto } from './dto/start-game-participation-response.dto';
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

  @Post('join')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Ingresar al concurso',
    description:
      'Permite que un participante ya registrado ingrese al concurso mediante su correo electrónico.',
  })
  @ApiBody({ type: JoinGameDto })
  @ApiCreatedResponse({
    description: 'El participante ingresó al concurso correctamente.',
    type: JoinGameResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Los datos enviados no son válidos.',
  })
  @ApiNotFoundResponse({
    description:
      'No existe un participante registrado con ese correo electrónico o no existe ningún concurso.',
  })
  @ApiConflictResponse({
    description:
      'El concurso ya finalizó o el participante ya ingresó a este concurso.',
  })
  async join(
    @Body() joinGameDto: JoinGameDto,
  ): Promise<JoinGameResponseDto> {
    return this.gameService.join(joinGameDto);
  }

  @Post('participations/:participationId/start')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Iniciar una participación',
    description:
      'Registra el momento en que el participante comienza a jugar. El concurso debe estar en curso (RUNNING).',
  })
  @ApiParam({
    name: 'participationId',
    description: 'Identificador de la participación.',
    format: 'uuid',
  })
  @ApiCreatedResponse({
    description: 'La participación se inició correctamente.',
    type: StartGameParticipationResponseDto,
  })
  @ApiNotFoundResponse({
    description:
      'La participación indicada no existe o no existe el concurso asociado.',
  })
  @ApiConflictResponse({
    description:
      'El concurso todavía no comenzó, ya finalizó, o el participante ya había iniciado su participación.',
  })
  async startParticipation(
    @Param('participationId') participationId: string,
  ): Promise<StartGameParticipationResponseDto> {
    return this.gameService.startParticipation(participationId);
  }
}
