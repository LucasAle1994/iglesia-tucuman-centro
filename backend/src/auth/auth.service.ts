import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { AdminsService } from '../admins/admins.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';

interface LoginResult {
  accessToken: string;
  admin: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly adminsService: AdminsService,
    private readonly jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto): Promise<LoginResult> {
    const email = loginDto.email.trim().toLowerCase();

    const admin =
      await this.adminsService.findByEmailWithPassword(email);

    if (!admin || !admin.isActive) {
      throw new UnauthorizedException(
        'Credenciales inválidas.',
      );
    }

    const passwordIsValid = await bcrypt.compare(
      loginDto.password,
      admin.passwordHash,
    );

    if (!passwordIsValid) {
      throw new UnauthorizedException(
        'Credenciales inválidas.',
      );
    }

    const payload = {
      sub: admin.id,
      email: admin.email,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      admin: {
        id: admin.id,
        firstName: admin.firstName,
        lastName: admin.lastName,
        email: admin.email,
      },
    };
  }
}