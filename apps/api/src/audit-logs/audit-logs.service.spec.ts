import { Test, TestingModule } from '@nestjs/testing';
import { AuditLogsService } from './audit-logs.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrganizationContextService } from '../organization/organization-context/organization-context.service.js';

describe('AuditLogsService', () => {
  let service: AuditLogsService;

  const prismaMock = {
    auditLog: {
      findMany: vi.fn(),
      count: vi.fn(),
    },
  };

  const organizationContextServiceMock = {
    getOrganizationIds: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditLogsService,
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

    service = module.get<AuditLogsService>(AuditLogsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should filter audit logs by organization IDs', async () => {
    organizationContextServiceMock.getOrganizationIds.mockResolvedValue([
      'org-1',
    ]);

    prismaMock.auditLog.findMany.mockResolvedValue([]);
    prismaMock.auditLog.count.mockResolvedValue(0);

    await service.findAll('user-1', {});

    expect(prismaMock.auditLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          organizationId: {
            in: ['org-1'],
          },
        },
      }),
    );
  });

  it('should return empty result when user has no organizations', async () => {
    organizationContextServiceMock.getOrganizationIds.mockResolvedValue([]);

    const result = await service.findAll('user-1', {});

    expect(result).toEqual({
      data: [],
      meta: {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
      },
    });

    expect(prismaMock.auditLog.findMany).not.toHaveBeenCalled();
    expect(prismaMock.auditLog.count).not.toHaveBeenCalled();
  });

  it('should apply action filter', async () => {
    organizationContextServiceMock.getOrganizationIds.mockResolvedValue([
      'org-1',
    ]);

    prismaMock.auditLog.findMany.mockResolvedValue([]);
    prismaMock.auditLog.count.mockResolvedValue(0);

    await service.findAll('user-1', {
      action: 'CONTRACT_CREATED',
    });

    expect(prismaMock.auditLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          organizationId: {
            in: ['org-1'],
          },
          action: 'CONTRACT_CREATED',
        },
      }),
    );
  });
});
