import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash, randomUUID } from 'node:crypto';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { GoogleRegisterDto } from './dto/register.google.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (exists) {
      throw new ConflictException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        hashedPassword,
        firstName: dto.firstName,
        lastName: dto.lastName,
        username: dto.username,
      },
    });

    return { message: 'User Created', id: user.id };
  }
  async findOrCreateGoogleUser(dto: GoogleRegisterDto) {
    const exists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (exists) {
      return exists;
    }

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        firstName: dto.firstName,
        lastName: dto.lastName,
      },
    });

    return user;
  }

  async login(dto: LoginDto) {
    const userExists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!userExists) {
      throw new UnauthorizedException('Invalid Credentials');
    }

    if (!userExists.hashedPassword) {
      throw new UnauthorizedException(
        'Invalid Credentials or try to sign in with Google.',
      );
    }

    const passwordMatch = await bcrypt.compare(
      dto.password,
      userExists.hashedPassword,
    );

    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid Credentials');
    }

    return this.generateTokens(userExists);
  }

  private hashRefreshToken(token: string): string {
    return `sha256:${createHash('sha256').update(token, 'utf8').digest('hex')}`;
  }

  async refresh(token: string) {
    let subject: string;

    try {
      const decoded = this.jwt.verify<{ sub?: unknown }>(token, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      if (typeof decoded?.sub !== 'string' || !decoded.sub) {
        throw new UnauthorizedException('Invalid Token');
      }

      subject = decoded.sub;
    } catch {
      throw new UnauthorizedException('Invalid Token');
    }

    const tokenExists = await this.prisma.refreshTokens.findUnique({
      where: { token: this.hashRefreshToken(token) },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
          },
        },
      },
    });

    if (
      !tokenExists ||
      tokenExists.revoked ||
      tokenExists.expiresAt <= new Date() ||
      tokenExists.user.id !== subject
    ) {
      throw new UnauthorizedException('Invalid Token');
    }

    const payload = {
      sub: tokenExists.user.id,
      email: tokenExists.user.email,
      username: tokenExists.user.username,
      firstname: tokenExists.user.firstName,
    };
    const accessToken = this.jwt.sign(payload);
    return { accessToken };
  }

  async logout(token: string) {
    const result = await this.prisma.refreshTokens.updateMany({
      where: { token: this.hashRefreshToken(token) },
      data: { revoked: true },
    });

    if (result.count === 0) {
      throw new UnauthorizedException('Not available');
    }

    return { message: 'Logout Successful' };
  }

  async generateTokens(user: {
    id: string;
    email: string;
    username: string | null;
    firstName: string;
  }) {
    await this.prisma.refreshTokens.deleteMany({ where: { userId: user.id } });

    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      firstname: user.firstName,
    };

    const accessToken = this.jwt.sign(payload);
    const refreshToken = this.jwt.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: '7d',
      jwtid: randomUUID(),
    });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.refreshTokens.create({
      data: {
        userId: user.id,
        token: this.hashRefreshToken(refreshToken),
        expiresAt,
      },
    });

    return { accessToken, refreshToken };
  }
}
