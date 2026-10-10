import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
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
import { GameQuestionResponseDto } from './dto/game-question-response.dto';
import { AnswerGameQuestionDto } from './dto/answer-game-question.dto';
import { AnswerGameQuestionResponseDto } from './dto/answer-game-question-response.dto';
import { DisqualifyParticipationResponseDto } from './dto/disqualify-participation-response.dto';
import { GameResultsResponseDto } from './dto/game-results-response.dto';
import { GameHistoryEntryDto } from './dto/game-history-entry.dto';
import { GameHistoryResultsResponseDto } from './dto/game-history-results-response.dto';
import { ParticipationSessionResponseDto } from './dto/participation-session-response.dto';
import { UpdatePlayButtonDto } from './dto/update-play-button.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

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

  @Post('participations/:participationId/answer')
@HttpCode(HttpStatus.OK)
@ApiOperation({
  summary: 'Responder una pregunta',
  description:
    'Registra la respuesta del participante y calcula el tiempo utilizado por el servidor.',
})
@ApiParam({
  name: 'participationId',
  description: 'Identificador de la participación.',
  format: 'uuid',
})
@ApiBody({
  type: AnswerGameQuestionDto,
})
@ApiOkResponse({
  description: 'Respuesta registrada correctamente.',
  type: AnswerGameQuestionResponseDto,
})
@ApiBadRequestResponse({
  description: 'Los datos enviados no son válidos.',
})
@ApiNotFoundResponse({
  description:
    'La participación o pregunta indicada no existe.',
})
@ApiConflictResponse({
  description:
    'La participación no puede responder la pregunta, la pregunta no corresponde al turno actual o el tiempo ya terminó.',
})
async answerQuestion(
  @Param('participationId') participationId: string,
  @Body() answerGameQuestionDto: AnswerGameQuestionDto,
): Promise<AnswerGameQuestionResponseDto> {
  return this.gameService.answerQuestion(
    participationId,
    answerGameQuestionDto,
  );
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

  
  @Get('play-button')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Consultar si el botón JUGAR está habilitado',
  })
  @ApiOkResponse({
    description: 'Configuración actual del botón JUGAR.',
  })
  async getPlayButtonStatus(): Promise<{ enabled: boolean }> {
    return this.gameService.getPlayButtonStatus();
  }

  @Patch('play-button')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Activar o desactivar el botón JUGAR',
  })
  @ApiBody({ type: UpdatePlayButtonDto })
  @ApiOkResponse({
    description: 'Configuración del botón JUGAR actualizada.',
  })
  @ApiUnauthorizedResponse({
    description: 'El token de autenticación no es válido o no fue proporcionado.',
  })
  async setPlayButtonStatus(
    @Body() dto: UpdatePlayButtonDto,
  ): Promise<{ enabled: boolean }> {
    return this.gameService.setPlayButtonStatus(dto.enabled);
  }


  @Get('results')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Consultar resultados públicos del concurso actual',
    description:
      'Devuelve únicamente el estado de revelación hasta que administración publique el ranking.',
  })
  @ApiOkResponse({
    description: 'Estado de revelación y, si corresponde, ranking público.',
    type: GameResultsResponseDto,
  })
  @ApiNotFoundResponse({ description: 'No existe ningún concurso registrado.' })
  async getResults(): Promise<GameResultsResponseDto> {
    return this.gameService.getResults();
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Consultar el historial de concursos' })
  @ApiOkResponse({ type: GameHistoryEntryDto, isArray: true })
  @ApiUnauthorizedResponse({
    description: 'El token de autenticación no es válido o no fue proporcionado.',
  })
  async getHistory(): Promise<GameHistoryEntryDto[]> {
    return this.gameService.getHistory();
  }

  @Get('history/:gameId/results')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Consultar el ranking completo de un concurso finalizado' })
  @ApiParam({ name: 'gameId', description: 'Identificador del concurso.', format: 'uuid' })
  @ApiOkResponse({ type: GameHistoryResultsResponseDto })
  @ApiNotFoundResponse({ description: 'El concurso indicado no existe.' })
  @ApiUnauthorizedResponse({
    description: 'El token de autenticación no es válido o no fue proporcionado.',
  })
  async getHistoryResults(
    @Param('gameId') gameId: string,
  ): Promise<GameHistoryResultsResponseDto> {
    return this.gameService.getHistoryResults(gameId);
  }

  @Post(':gameId/present-winners')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar la presentación de ganadores' })
  @ApiParam({ name: 'gameId', description: 'Identificador del concurso.', format: 'uuid' })
  @ApiOkResponse({ type: GameStatusResponseDto })
  @ApiConflictResponse({
    description: 'El concurso debe estar finalizado y sus resultados revelados.',
  })
  @ApiUnauthorizedResponse({
    description: 'El token de autenticación no es válido o no fue proporcionado.',
  })
  async presentWinners(
    @Param('gameId') gameId: string,
  ): Promise<GameStatusResponseDto> {
    return this.gameService.startWinnerPresentation(gameId);
  }

  @Post('reveal-results')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revelar los resultados del concurso finalizado' })
  @ApiOkResponse({
    description: 'Resultados revelados correctamente.',
    type: GameStatusResponseDto,
  })
  @ApiConflictResponse({
    description: 'Los resultados solo pueden revelarse cuando el concurso finalizó.',
  })
  @ApiUnauthorizedResponse({
    description: 'El token de autenticación no es válido o no fue proporcionado.',
  })
  async revealResults(): Promise<GameStatusResponseDto> {
    return this.gameService.revealResults();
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
  async join(@Body() joinGameDto: JoinGameDto): Promise<JoinGameResponseDto> {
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

  @Get('participations/:participationId/session')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Recuperar el estado de una participación',
    description:
      'Devuelve únicamente los identificadores y estados necesarios para restaurar la sesión del participante.',
  })
  @ApiParam({
    name: 'participationId',
    description: 'Identificador de la participación.',
    format: 'uuid',
  })
  @ApiOkResponse({ type: ParticipationSessionResponseDto })
  @ApiNotFoundResponse({
    description: 'La participación o el concurso asociado no existe.',
  })
  async getParticipationSession(
    @Param('participationId') participationId: string,
  ): Promise<ParticipationSessionResponseDto> {
    return this.gameService.getParticipationSession(participationId);
  }

  @Get('participations/:participationId/question')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Obtener la pregunta actual',
    description:
      'Obtiene la siguiente pregunta pendiente de una participación iniciada.',
  })
  @ApiParam({
    name: 'participationId',
    description: 'Identificador de la participación.',
    format: 'uuid',
  })
  @ApiOkResponse({
    description: 'Pregunta obtenida correctamente.',
    type: GameQuestionResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'La participación, concurso o pregunta indicada no existe.',
  })
  @ApiConflictResponse({
    description:
      'El concurso no está en curso o la participación todavía no comenzó.',
  })
  async getCurrentQuestion(
    @Param('participationId') participationId: string,
  ): Promise<GameQuestionResponseDto> {
    return this.gameService.getCurrentQuestion(participationId);
  }

  @Post('participations/:participationId/disqualify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Descalificar una participación',
    description:
      'Marca la participación como descalificada y finaliza el concurso si no quedan participantes activos.',
  })
  @ApiParam({
    name: 'participationId',
    description: 'Identificador de la participación.',
    format: 'uuid',
  })
  @ApiOkResponse({
    description: 'La participación fue descalificada correctamente.',
    type: DisqualifyParticipationResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'La participación indicada no existe.',
  })
  async disqualifyParticipation(
    @Param('participationId') participationId: string,
  ): Promise<DisqualifyParticipationResponseDto> {
    return this.gameService.disqualifyParticipation(participationId);
  }
}
