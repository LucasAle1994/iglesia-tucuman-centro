import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Admin } from './entities/admin.entity';

@Injectable()
export class AdminRepository {
  constructor(
    @InjectRepository(Admin)
    private readonly repository: Repository<Admin>,
  ) {}

  async findByEmail(email: string): Promise<Admin | null> {
    return this.repository.findOne({
      where: {
        email,
      },
    });
  }

  async findByEmailWithPassword(
    email: string,
  ): Promise<Admin | null> {
    return this.repository
      .createQueryBuilder('admin')
      .addSelect('admin.passwordHash')
      .where('admin.email = :email', { email })
      .getOne();
  }

  async create(
    adminData: Partial<Admin>,
  ): Promise<Admin> {
    const admin = this.repository.create(adminData);

    return this.repository.save(admin);
  }
}