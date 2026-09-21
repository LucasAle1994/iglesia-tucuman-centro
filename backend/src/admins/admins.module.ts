import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Admin } from './entities/admin.entity';
import { AdminRepository } from './admin.repository';
import { AdminsService } from './admins.service';

@Module({
  imports: [TypeOrmModule.forFeature([Admin])],
  providers: [AdminsService, AdminRepository],
  exports: [AdminsService],
})
export class AdminsModule {}