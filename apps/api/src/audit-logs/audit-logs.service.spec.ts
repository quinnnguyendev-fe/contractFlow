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

  const organizationContextServiceMock = {};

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
});
