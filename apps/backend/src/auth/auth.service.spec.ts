import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService refresh token protection', () => {
  let service: AuthService;

  const rawToken = 'synthetic-refresh-token';
  const digest = `sha256:${createHash('sha256').update(rawToken).digest('hex')}`;
  const user = {
    id: 'user-1',
    email: 'demo@example.com',
    username: 'demo',
    firstName: 'Demo',
  };

  const mockPrisma = {
    refreshTokens: {
      findUnique: jest.fn(),
      deleteMany: jest.fn(),
      create: jest.fn(),
      updateMany: jest.fn(),
    },
  };

  const mockJwt = {
    verify: jest.fn(),
    sign: jest.fn(),
  };

  const validSession = () => ({
    user,
    revoked: false,
    expiresAt: new Date(Date.now() + 60_000),
  });

  beforeEach(() => {
    jest.resetAllMocks();

    mockJwt.verify.mockReturnValue({ sub: user.id });
    mockJwt.sign.mockReturnValue('synthetic-access-token');
    mockPrisma.refreshTokens.findUnique.mockResolvedValue(validSession());
    mockPrisma.refreshTokens.updateMany.mockResolvedValue({ count: 1 });

    service = new AuthService(
      mockPrisma as unknown as PrismaService,
      mockJwt as unknown as JwtService,
    );
  });

  it('stores only a digest while returning the original refresh token', async () => {
    mockJwt.sign
      .mockReturnValueOnce('synthetic-access-token')
      .mockReturnValueOnce(rawToken);

    const result = await service.generateTokens(user);

    expect(result).toEqual({
      accessToken: 'synthetic-access-token',
      refreshToken: rawToken,
    });

    expect(mockPrisma.refreshTokens.create).toHaveBeenCalledWith({
      data: {
        userId: user.id,
        token: digest,
        expiresAt: expect.any(Date),
      },
    });

    expect(
      mockPrisma.refreshTokens.create.mock.calls[0][0].data.token,
    ).not.toBe(rawToken);

    expect(mockJwt.sign).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ sub: user.id }),
      expect.objectContaining({
        expiresIn: '7d',
        jwtid: expect.any(String),
      }),
    );
  });

  it('issues distinct refresh token identifiers on repeated logins', async () => {
    await service.generateTokens(user);
    await service.generateTokens(user);

    const firstId = mockJwt.sign.mock.calls[1][1].jwtid;
    const secondId = mockJwt.sign.mock.calls[3][1].jwtid;

    expect(firstId).toEqual(expect.any(String));
    expect(secondId).toEqual(expect.any(String));
    expect(firstId).not.toBe(secondId);
  });

  it('verifies the original token and finds its digest', async () => {
    await expect(service.refresh(rawToken)).resolves.toEqual({
      accessToken: 'synthetic-access-token',
    });

    expect(mockJwt.verify).toHaveBeenCalledWith(
      rawToken,
      { secret: process.env.JWT_REFRESH_SECRET },
    );

    expect(mockPrisma.refreshTokens.findUnique).toHaveBeenCalledWith({
      where: { token: digest },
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

    expect(mockJwt.sign).toHaveBeenCalledWith(
      expect.objectContaining({ sub: user.id }),
    );
  });

  it('rejects a token with an invalid signature before querying the database', async () => {
    mockJwt.verify.mockImplementation(() => {
      throw new Error('Invalid signature');
    });

    await expect(service.refresh(rawToken)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    expect(mockPrisma.refreshTokens.findUnique).not.toHaveBeenCalled();
    expect(mockJwt.sign).not.toHaveBeenCalled();
  });

  it('rejects a token without a valid subject', async () => {
    mockJwt.verify.mockReturnValue({});

    await expect(service.refresh(rawToken)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    expect(mockPrisma.refreshTokens.findUnique).not.toHaveBeenCalled();
    expect(mockJwt.sign).not.toHaveBeenCalled();
  });

  it('rejects unknown and legacy plaintext sessions without a raw-token lookup', async () => {
    mockPrisma.refreshTokens.findUnique.mockResolvedValue(null);

    await expect(service.refresh(rawToken)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    expect(mockPrisma.refreshTokens.findUnique).toHaveBeenCalledTimes(1);
    expect(mockPrisma.refreshTokens.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { token: digest } }),
    );
    expect(mockJwt.sign).not.toHaveBeenCalled();
  });

  it.each([
    {
      reason: 'revoked',
      revoked: true,
      expiresAt: new Date(Date.now() + 60_000),
    },
    { reason: 'expired', revoked: false, expiresAt: new Date(0) },
  ])('rejects a $reason session', async ({ revoked, expiresAt }) => {
    mockPrisma.refreshTokens.findUnique.mockResolvedValue({
      user,
      revoked,
      expiresAt,
    });

    await expect(service.refresh(rawToken)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    expect(mockJwt.sign).not.toHaveBeenCalled();
  });

  it('rejects a session whose stored user differs from the verified subject', async () => {
    mockJwt.verify.mockReturnValue({ sub: 'user-2' });

    await expect(service.refresh(rawToken)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    expect(mockJwt.sign).not.toHaveBeenCalled();
  });

  it('revokes only the stored digest on logout', async () => {
    await expect(service.logout(rawToken)).resolves.toEqual({
      message: 'Logout Successful',
    });

    expect(mockPrisma.refreshTokens.updateMany).toHaveBeenCalledWith({
      where: { token: digest },
      data: { revoked: true },
    });
  });

  it('rejects logout for an unknown session', async () => {
    mockPrisma.refreshTokens.updateMany.mockResolvedValue({ count: 0 });

    await expect(service.logout(rawToken)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
