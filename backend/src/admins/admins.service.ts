import { Injectable } from '@nestjs/common';
import { AdminRepository } from './admin.repository';
import { Admin } from './entities/admin.entity';

@Injectable()
export class AdminsService {
  constructor(
    private readonly adminRepository: AdminRepository,
  ) {}

  async findByEmail(email: string) {
    return this.adminRepository.findByEmail(email);
  }

  async findByEmailWithPassword(email: string) {
    return this.adminRepository.findByEmailWithPassword(email);
  }

  async create(adminData: Partial<Admin>): Promise<Admin> {
    return this.adminRepository.create(adminData);
  }
}