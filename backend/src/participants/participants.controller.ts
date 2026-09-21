import {
  Body,
  Controller,
  Delete,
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
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { CreateParticipantDto } from './dto/create-participant.dto';
import { ParticipantResponseDto } from './dto/participant-response.dto';
import { ParticipantService } from './participants.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Participants')
@Controller('participants')
export class ParticipantController {
  constructor(private readonly participantService: ParticipantService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Registrar un participante',
    description:
      'Registra un nuevo participante para el concurso Cuenta Regresiva.',
  })
  @ApiCreatedResponse({
    description: 'Participante registrado correctamente.',
    type: ParticipantResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Los datos enviados no son válidos.',
  })
  @ApiConflictResponse({
    description:
      'Ya existe un participante registrado con el correo electrónico indicado.',
  })
  async create(
    @Body() createParticipantDto: CreateParticipantDto,
  ): Promise<ParticipantResponseDto> {
    return this.participantService.create(createParticipantDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Obtener participantes',
    description:
      'Obtiene todos los participantes registrados en el concurso. Requiere autenticación de administrador.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Listado de participantes obtenido correctamente.',
    type: ParticipantResponseDto,
    isArray: true,
  })
  @ApiUnauthorizedResponse({
    description:
      'El token de autenticación no es válido o no fue proporcionado.',
  })
  async findAll(): Promise<ParticipantResponseDto[]> {
    return this.participantService.findAll();
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Eliminar un participante',
    description:
      'Elimina un participante registrado. Requiere autenticación de administrador.',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Participante eliminado correctamente.',
  })
  @ApiNotFoundResponse({
    description: 'No se encontró el participante indicado.',
  })
  @ApiUnauthorizedResponse({
    description:
      'El token de autenticación no es válido o no fue proporcionado.',
  })
  async remove(@Param('id') id: string): Promise<void> {
    return this.participantService.remove(id);
  }
}
