import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AdminsModule } from '../admins/admins.module';
import { GameModule } from '../game/game.module';
import { SeederService } from './seeder.service';

@Module({
  imports: [ConfigModule, AdminsModule, GameModule],
  providers: [SeederService],
}) 
export class SeederModule {}