import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service.js';
import { UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcrypt';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('bcrypt', () => ({
  compare: vi.fn<(data: string, encrypted: string) => Promise<boolean>>(),
}));

describe('AuthService', () => {
  let service: AuthService;

  const prismaMock = {
    user: {
      findUnique: vi.fn(),
    },
  };

  const jwtServiceMock = {
    signAsync: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: JwtService,
          useValue: jwtServiceMock,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    const loginDto = {
      email: 'admin@acme.com',
      password: 'Password123!',
    };

    it('should throw UnauthorizedException when user does not exist', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { email: loginDto.email },
        include: { memberships: true },
      });
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: loginDto.email,
        passwordHash: 'hashed-password',
        memberships: [
          {
            organizationId: 'org-1',
            role: 'OWNER',
          },
        ],
      });

      vi.mocked(compare).mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );

      expect(compare).toHaveBeenCalledWith(
        loginDto.password,
        'hashed-password',
      );
    });

    it('should throw UnauthorizedException when user has no organization membership', async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: loginDto.email,
        passwordHash: 'hashed-password',
        memberships: [],
      });

      vi.mocked(compare).mockResolvedValue(true);

      await expect(service.login(loginDto)).rejects.toThrow(
        'User does not belong to any organization',
      );

      expect(jwtServiceMock.signAsync).not.toHaveBeenCalled();
    });

    it('should return accessToken when credentials are valid', async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: loginDto.email,
        passwordHash: 'hashed-password',
        memberships: [
          {
            organizationId: 'org-1',
            role: 'OWNER',
          },
        ],
      });

      vi.mocked(compare).mockResolvedValue(true);
      jwtServiceMock.signAsync.mockResolvedValue('mock-access-token');

      const result = await service.login(loginDto);

      expect(result).toEqual({
        accessToken: 'mock-access-token',
      });

      expect(jwtServiceMock.signAsync).toHaveBeenCalledWith({
        sub: 'user-1',
        email: loginDto.email,
        organizationId: 'org-1',
        role: 'OWNER',
      });
    });
  });
});
