import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';


import { CreateParticipantDto } from './dto/create-participant.dto';
import { ParticipantResponseDto } from './dto/participant-response.dto';
import { Participant } from './entities/participant.entity';
import { ParticipantRepository } from './participants.repository';

@Injectable()
export class ParticipantService {
  constructor(
    private readonly participantRepository: ParticipantRepository,
  ) {}

  async create(
    createParticipantDto: CreateParticipantDto,
  ): Promise<ParticipantResponseDto> {
    const email = createParticipantDto.email.trim().toLowerCase();

    const existingParticipant =
      await this.participantRepository.findByEmail(email);

    if (existingParticipant) {
      throw new ConflictException(
        'Ya existe un participante registrado con este correo electrónico.',
      );
    }

    const participant = await this.participantRepository.create({
      ...createParticipantDto,
      firstName: createParticipantDto.firstName.trim(),
      lastName: createParticipantDto.lastName.trim(),
      church: createParticipantDto.church.trim(),
      phone: createParticipantDto.phone.trim(),
      email,
    });

    return this.toResponseDto(participant);
  }

  async findAll(): Promise<ParticipantResponseDto[]> {
    const participants = await this.participantRepository.findAll();

    return participants.map((participant) =>
      this.toResponseDto(participant),
    );
  }

  async findByEmail(email: string): Promise<Participant | null> {
    return this.participantRepository.findByEmail(email);
  }

  private toResponseDto(
    participant: Participant,
  ): ParticipantResponseDto {
    return {
      id: participant.id,
      firstName: participant.firstName,
      lastName: participant.lastName,
      church: participant.church,
      age: participant.age,
      phone: participant.phone,
      email: participant.email,
      createdAt: participant.createdAt,
      updatedAt: participant.updatedAt,
    };
  }

  async remove(id: string): Promise<void> {
  const participant = await this.participantRepository.findById(id);

  if (!participant) {
    throw new NotFoundException(
      'No se encontró el participante indicado.',
    );
  }

  await this.participantRepository.delete(id);
}
}