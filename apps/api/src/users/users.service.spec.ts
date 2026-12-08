import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrganizationContextService } from '../organization/organization-context/organization-context.service.js';
import { NotFoundException } from '@nestjs/common';

describe('UsersService', () => {
  let service: UsersService;

  const prismaMock = {
    user: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    membership: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  const organizationContextServiceMock = {
    getOrganizationIds: vi.fn(),
    hasMembership: vi.fn().mockResolvedValue(true),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: OrganizationContextService,
          useValue: organizationContextServiceMock,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should filter users by organization IDs', async () => {
    organizationContextServiceMock.getOrganizationIds.mockResolvedValue([
      'org-1',
    ]);

    prismaMock.user.findMany.mockResolvedValue([]);

    await service.findAll('user-1');

    expect(prismaMock.user.findMany).toHaveBeenCalledWith({
      where: {
        memberships: {
          some: {
            organizationId: { in: ['org-1'] },
          },
        },
      },
      select: expect.any(Object),
      orderBy: {
        email: 'asc',
      },
    });
  });

  it('should not create a user when actor has no membership in organization', async () => {
    organizationContextServiceMock.hasMembership.mockResolvedValue(false);

    await expect(
      service.create('user-1', 'org-2', {
        email: 'new@acme.com',
        name: 'New User',
        password: 'Password123!',
        role: 'MEMBER',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('should return empty array when user has no organizations', async () => {
    organizationContextServiceMock.getOrganizationIds.mockResolvedValue([]);

    await expect(service.findAll('user-1')).resolves.toEqual([]);

    expect(prismaMock.user.findMany).not.toHaveBeenCalled();
  });

});
