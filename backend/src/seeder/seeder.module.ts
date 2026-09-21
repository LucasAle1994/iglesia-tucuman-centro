import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AdminsModule } from '../admins/admins.module';
import { SeederService } from './seeder.service';

@Module({
  imports: [ConfigModule, AdminsModule],
  providers: [SeederService],
}) 
export class SeederModule {}