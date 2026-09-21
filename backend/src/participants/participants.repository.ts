import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Participant } from './entities/participant.entity';

@Injectable()
export class ParticipantRepository {
  constructor(
    @InjectRepository(Participant)
    private readonly repository: Repository<Participant>,
  ) {}

  async findByEmail(email: string): Promise<Participant | null> {
    return this.repository.findOne({
      where: {
        email,
      },
    });
  }

  async create(participantData: Partial<Participant>): Promise<Participant> {
    const participant = this.repository.create(participantData);

    return this.repository.save(participant);
  }

  async findAll(): Promise<Participant[]> {
    return this.repository.find();
  }

  async findById(id: string): Promise<Participant | null> {
  return this.repository.findOne({
    where: {
      id,
    },
  });
}

async delete(id: string): Promise<void> {
  await this.repository.delete(id);
}
}