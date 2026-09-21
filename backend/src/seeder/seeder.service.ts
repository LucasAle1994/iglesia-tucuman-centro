import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

import { AdminsService } from '../admins/admins.service';

@Injectable()
export class SeederService implements OnModuleInit {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly adminsService: AdminsService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedAdmin();
  }

  private async seedAdmin(): Promise<void> {
    const email = this.configService
      .getOrThrow<string>('ADMIN_EMAIL')
      .trim()
      .toLowerCase();

    const password =
      this.configService.getOrThrow<string>('ADMIN_PASSWORD');

    const existingAdmin =
      await this.adminsService.findByEmail(email);

    if (existingAdmin) {
      this.logger.log('Administrador inicial ya existe.');
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await this.adminsService.create({
      firstName: 'Administrador',
      lastName: 'Principal',
      email,
      passwordHash,
      isActive: true,
    });

    this.logger.log('Administrador inicial creado correctamente.');
  }
}