import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { LogoutDto } from './dto/logout.dto';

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
      data: { email: dto.email, hashedPassword },
    });

    return { message: 'User Created', id: user.id };
  }

  async login(dto: LoginDto) {
    const userExists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!userExists) {
      throw new UnauthorizedException('Invalid Credentials');
    }

    const passwordMatch = await bcrypt.compare(
      dto.password,
      userExists.hashedPassword,
    );

    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid Credentials');
    }

    await this.prisma.refreshTokens.deleteMany({
      where: { userId: userExists.id },
    });

    const payload = { sub: userExists.id, email: userExists.email };

    const accessToken = this.jwt.sign(payload);

    const refreshToken = this.jwt.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: '7d',
    });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const token = await this.prisma.refreshTokens.create({
      data: {
        userId: userExists.id,
        token: refreshToken,
        expiresAt: expiresAt,
      },
    });

    return { accessToken, refreshToken };
  }

  async refresh(dto: RefreshDto) {
    try {
      this.jwt.verify(dto.token, {
        secret: process.env.JWT_REFRESH_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Invalid Token');
    }

    const tokenExists = await this.prisma.refreshTokens.findUnique({
      where: { token: dto.token },
      include: { user: true },
    });

    if (!tokenExists) {
      throw new UnauthorizedException('Token Does not Exist');
    }

    if (tokenExists.revoked) {
      throw new UnauthorizedException('Token Does not Exist');
    }

    if (tokenExists.expiresAt < new Date()) {
      throw new UnauthorizedException('Token Does not Exist');
    }

    const payload = { sub: tokenExists.user.id, email: tokenExists.user.email };
    const accessToken = this.jwt.sign(payload);
    return { accessToken };
  }

  async logout(dto: LogoutDto) {
    const tokenExists = await this.prisma.refreshTokens.findUnique({
      where: { token: dto.token },
    });

    if (!tokenExists) {
      throw new UnauthorizedException('Not available');
    }

    await this.prisma.refreshTokens.update({
      where: { token: dto.token },
      data: { revoked: true },
    });

    return { message: 'Logout Successful' };
  }
}
