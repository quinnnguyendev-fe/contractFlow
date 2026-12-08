import { Test, TestingModule } from '@nestjs/testing';
import { ContractsService } from './contracts.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrganizationContextService } from '../organization/organization-context/organization-context.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

describe('ContractsService', () => {
  let service: ContractsService;

  const prismaMock = {
    contract: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
    membership: {
      findMany: vi.fn(),
    },
    notification: {
      createMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  const organizationContextServiceMock = {
    getOrganizationIds: vi.fn(),
    hasMembership: vi.fn().mockResolvedValue(true),
  };

  const notificationsServiceMock = {
    create: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    organizationContextServiceMock.getOrganizationIds.mockResolvedValue([
      'org-1',
    ]);

    prismaMock.$transaction.mockImplementation(async (callbackOperations) => {
      if (typeof callbackOperations === 'function') {
        return callbackOperations({
          contract: {
            create: prismaMock.contract.create,
            update: prismaMock.contract.update,
          },
          auditLog: {
            create: prismaMock.auditLog.create,
          },
          membership: {
            findMany: prismaMock.membership.findMany,
          },
          notification: {
            createMany: prismaMock.notification.createMany,
          },
        });
      }

      return Promise.all(callbackOperations);
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContractsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: OrganizationContextService,
          useValue: organizationContextServiceMock,
        },
        {
          provide: NotificationsService,
          useValue: notificationsServiceMock,
        },
      ],
    }).compile();

    service = module.get<ContractsService>(ContractsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated contracts', async () => {
      const contracts = [{ id: 'contract-1', title: 'Test contract' }];

      (prismaMock.contract.count.mockResolvedValue(25),
        prismaMock.contract.findMany.mockResolvedValue(contracts));

      const result = await service.findAll('user-1', {
        page: 2,
        limit: 10,
      });

      expect(result).toEqual({
        data: contracts,
        meta: {
          page: 2,
          limit: 10,
          total: 25,
          totalPages: 3,
        },
      });

      expect(
        organizationContextServiceMock.getOrganizationIds,
      ).toHaveBeenCalledWith('user-1');

      expect(prismaMock.contract.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            organizationId: { in: ['org-1'] },
            status: { not: 'ARCHIVED' },
          },
          skip: 10,
          take: 10,
          orderBy: { createdAt: 'desc' },
        }),
      );
    });
    it('should exclude archived contracts by default', async () => {
      prismaMock.contract.count.mockResolvedValue(0);
      prismaMock.contract.findMany.mockResolvedValue([]);

      await service.findAll('user-1', {});

      expect(prismaMock.contract.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: { not: 'ARCHIVED' },
          }),
        }),
      );
    });

    it('should filter by status and search keyword', async () => {
      prismaMock.contract.count.mockResolvedValue(1);
      prismaMock.contract.findMany.mockResolvedValue([]);

      await service.findAll('user-1', {
        status: 'ACTIVE',
        search: 'Acme',
      });

      expect(prismaMock.contract.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: 'ACTIVE',
            OR: expect.any(Array),
          }),
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a contract when it exists', async () => {
      const contract = {
        id: 'contract-1',
        organizationId: 'org-1',
        title: 'Test contract',
      };

      prismaMock.contract.findFirst.mockResolvedValue(contract);

      const result = await service.findOne('user-1', 'contract-1');

      expect(result).toEqual(contract);
      expect(prismaMock.contract.findFirst).toHaveBeenCalledWith({
        where: {
          id: 'contract-1',
          organizationId: { in: ['org-1'] },
        },
      });
    });

    it('should throw NotFoundException when contract does not exist', async () => {
      prismaMock.contract.findFirst.mockResolvedValue(null);

      await expect(
        service.findOne('user-1', 'missing-contract'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should not allow access to a contract from another organization', async () => {
      prismaMock.contract.findFirst.mockResolvedValue(null);

      await expect(
        service.findOne('user-1', 'contract-other-org'),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.contract.findFirst).toHaveBeenCalledWith({
        where: {
          id: 'contract-other-org',
          organizationId: { in: ['org-1'] },
        },
      });
    });
  });

  describe('create', () => {
    const createContractDto = {
      contractNumber: 'CTR-TEST-001',
      title: 'Test contract',
      counterparty: 'Acme Inc.',
      contractType: 'SERVICE',
      value: 10000,
      currency: 'USD',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
    };

    it('should create a contract and write audit log', async () => {
      const contract = {
        id: 'contract-1',
        ...createContractDto,
        organizationId: 'org-1',
        startDate: new Date(createContractDto.startDate),
        endDate: new Date(createContractDto.endDate),
      };

      prismaMock.contract.create.mockResolvedValue(contract);
      prismaMock.auditLog.create.mockResolvedValue({});

      const result = await service.create('user-1', 'org-1', createContractDto);

      expect(result).toEqual(contract);

      expect(prismaMock.contract.create).toHaveBeenCalledWith({
        data: {
          organizationId: 'org-1',
          contractNumber: createContractDto.contractNumber,
          title: createContractDto.title,
          counterparty: createContractDto.counterparty,
          contractType: createContractDto.contractType,
          value: createContractDto.value,
          currency: createContractDto.currency,
          startDate: new Date(createContractDto.startDate),
          endDate: new Date(createContractDto.endDate),
        },
      });

      expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          organizationId: 'org-1',
          actorId: 'user-1',
          action: 'CONTRACT_CREATED',
          entityType: 'CONTRACT',
          entityId: 'contract-1',
        }),
      });
    });

    it('should throw ConflictException when contract number already exists', async () => {
      prismaMock.contract.create.mockRejectedValue({
        code: 'P2002',
      });

      await expect(
        service.create('user-1', 'org-1', createContractDto),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('should update a contract and write audit log', async () => {
      const contract = {
        id: 'contract-1',
        organizationId: 'org-1',
        contractNumber: 'CTR-001',
        startDate: new Date('2026-01-01'),
        endDate: new Date('2026-12-31'),
      };

      const dto = {
        title: 'Updated contract',
        value: 20000,
      };

      const updatedContract = {
        ...contract,
        ...dto,
      };

      prismaMock.contract.findFirst.mockResolvedValue(contract);
      prismaMock.contract.update.mockResolvedValue(updatedContract);
      prismaMock.auditLog.create.mockResolvedValue({});

      const result = await service.update('user-1', 'contract-1', dto);

      expect(result).toEqual(updatedContract);

      expect(prismaMock.contract.update).toHaveBeenCalledWith({
        where: { id: 'contract-1' },
        data: {
          title: 'Updated contract',
          value: 20000,
        },
      });

      expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          organizationId: 'org-1',
          actorId: 'user-1',
          action: 'CONTRACT_UPDATED',
          entityType: 'CONTRACT',
          entityId: 'contract-1',
          metadata: {
            contractNumber: 'CTR-001',
            updatedFields: ['title', 'value'],
          },
        }),
      });
    });

    it('should throw NotFoundException when contract does not exist', async () => {
      prismaMock.contract.findFirst.mockResolvedValue(null);

      await expect(
        service.update('user-1', 'missing-contract', {
          title: 'Updated contract',
        }),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.contract.update).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when endDate is before startDate', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        startDate: new Date('2026-01-01'),
        endDate: new Date('2026-12-31'),
      });

      await expect(
        service.update('user-1', 'contract-1', {
          endDate: '2025-12-31',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(prismaMock.contract.update).not.toHaveBeenCalled();
    });
  });

  describe('updateStatus', () => {
    it('should update contract status, write audit log and notify members', async () => {
      const contract = {
        id: 'contract-1',
        organizationId: 'org-1',
        contractNumber: 'CTR-001',
        status: 'DRAFT',
      };

      const updatedContract = {
        ...contract,
        status: 'PENDING',
      };

      prismaMock.contract.findFirst.mockResolvedValue(contract);
      prismaMock.contract.update.mockResolvedValue(updatedContract);
      prismaMock.membership.findMany.mockResolvedValue([
        { userId: 'user-2' },
        { userId: 'user-3' },
      ]);
      prismaMock.auditLog.create.mockResolvedValue({});
      prismaMock.notification.createMany.mockResolvedValue({ count: 2 });

      const result = await service.updateStatus('user-1', 'contract-1', {
        status: 'PENDING',
      });

      expect(result).toEqual(updatedContract);

      expect(prismaMock.contract.update).toHaveBeenCalledWith({
        where: { id: 'contract-1' },
        data: { status: 'PENDING' },
      });

      expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          organizationId: 'org-1',
          actorId: 'user-1',
          action: 'CONTRACT_STATUS_CHANGED',
          entityId: 'contract-1',
          metadata: {
            fromStatus: 'DRAFT',
            toStatus: 'PENDING',
          },
        }),
      });

      expect(prismaMock.notification.createMany).toHaveBeenCalledWith({
        data: expect.arrayContaining([
          expect.objectContaining({
            userId: 'user-2',
            organizationId: 'org-1',
            entityId: 'contract-1',
          }),
          expect.objectContaining({
            userId: 'user-3',
            organizationId: 'org-1',
            entityId: 'contract-1',
          }),
        ]),
      });
    });

    it('should throw NotFoundException when contract does not exist', async () => {
      prismaMock.contract.findFirst.mockResolvedValue(null);

      await expect(
        service.updateStatus('user-1', 'missing-contract', {
          status: 'PENDING',
        }),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.contract.update).not.toHaveBeenCalled();
      expect(prismaMock.notification.createMany).not.toHaveBeenCalled();
    });

    it('should throw ConflictException for an invalid status transition', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'DRAFT',
      });

      await expect(
        service.updateStatus('user-1', 'contract-1', {
          status: 'EXPIRED',
        }),
      ).rejects.toThrow(ConflictException);

      expect(prismaMock.contract.update).not.toHaveBeenCalled();
      expect(prismaMock.auditLog.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when activating a contract before all approvals are approved', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
      });

      await expect(
        service.updateStatus('user-1', 'contract-1', {
          status: 'ACTIVE',
        }),
      ).rejects.toThrow(
        'Contract can only become ACTIVE after all approvals are approved',
      );

      expect(prismaMock.contract.update).not.toHaveBeenCalled();
      expect(prismaMock.auditLog.create).not.toHaveBeenCalled();
      expect(prismaMock.notification.createMany).not.toHaveBeenCalled();
    });

    it('should not create notifications when there are no other members', async () => {
      const contract = {
        id: 'contract-1',
        organizationId: 'org-1',
        contractNumber: 'CTR-001',
        status: 'DRAFT',
      };

      const updatedContract = {
        ...contract,
        status: 'PENDING',
      };

      prismaMock.contract.findFirst.mockResolvedValue(contract);
      prismaMock.contract.update.mockResolvedValue(updatedContract);
      prismaMock.membership.findMany.mockResolvedValue([]);

      const result = await service.updateStatus('user-1', 'contract-1', {
        status: 'PENDING',
      });

      expect(result).toEqual(updatedContract);
      expect(prismaMock.notification.createMany).not.toHaveBeenCalled();
    });
  });

  describe('archive', () => {
    it('should archive a contract and write audit log', async () => {
      const contract = {
        id: 'contract-1',
        organizationId: 'org-1',
        contractNumber: 'CTR-001',
        status: 'ACTIVE',
      };

      const archivedContract = {
        ...contract,
        status: 'ARCHIVED',
      };

      prismaMock.contract.findFirst.mockResolvedValue(contract);
      prismaMock.contract.update.mockResolvedValue(archivedContract);
      prismaMock.auditLog.create.mockResolvedValue({});

      const result = await service.archive('user-1', 'contract-1');

      expect(result).toEqual(archivedContract);

      expect(prismaMock.contract.update).toHaveBeenCalledWith({
        where: { id: 'contract-1' },
        data: { status: 'ARCHIVED' },
      });

      expect(prismaMock.auditLog.create).toHaveBeenCalledWith({
        data: {
          organizationId: 'org-1',
          actorId: 'user-1',
          action: 'CONTRACT_ARCHIVED',
          entityType: 'CONTRACT',
          entityId: 'contract-1',
          metadata: {
            contractNumber: 'CTR-001',
          },
        },
      });
    });

    it('should throw NotFoundException when contract does not exist', async () => {
      prismaMock.contract.findFirst.mockResolvedValue(null);

      await expect(
        service.archive('user-1', 'missing-contract'),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.contract.update).not.toHaveBeenCalled();
      expect(prismaMock.auditLog.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when contract is already archived', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        contractNumber: 'CTR-001',
        status: 'ARCHIVED',
      });

      await expect(service.archive('user-1', 'contract-1')).rejects.toThrow(
        'Contract is already archived',
      );

      expect(prismaMock.contract.update).not.toHaveBeenCalled();
      expect(prismaMock.auditLog.create).not.toHaveBeenCalled();
    });
  });
});
