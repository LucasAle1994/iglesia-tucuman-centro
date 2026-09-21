import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ParticipantController } from './participants.controller';
import { Participant } from './entities/participant.entity';
import { ParticipantRepository } from './participants.repository';
import { ParticipantService } from './participants.service';

@Module({
  imports: [TypeOrmModule.forFeature([Participant])],
  controllers: [ParticipantController],
  providers: [ParticipantService, ParticipantRepository],
  exports: [ParticipantService],
})
export class ParticipantModule {}