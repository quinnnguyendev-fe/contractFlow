import { Test, TestingModule } from '@nestjs/testing';

import { ApprovalService } from './approval.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrganizationContextService } from '../organization/organization-context/organization-context.service.js';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

describe('ApprovalService', () => {
  let service: ApprovalService;

  const prismaMock = {
    contract: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    membership: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
    approval: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
    notification: {
      create: vi.fn(),
      createMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  const organizationContextServiceMock = {
    getOrganizationIds: vi.fn(),
    hasMembership: vi.fn().mockResolvedValue(true),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    organizationContextServiceMock.getOrganizationIds.mockResolvedValue([
      'org-1',
    ]);

    prismaMock.$transaction.mockImplementation(async (callbackOperations) => {
      if (typeof callbackOperations === 'function') {
        return callbackOperations(prismaMock);
      }

      return Promise.all(callbackOperations);
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApprovalService,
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

    service = module.get<ApprovalService>(ApprovalService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an approval successfully', async () => {
      const contract = {
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
        contractNumber: 'CTR-001',
        title: 'Test Contract',
      };

      const approval = {
        id: 'approval-1',
        contractId: 'contract-1',
        approverId: 'user-2',
        status: 'PENDING',
      };

      prismaMock.contract.findFirst.mockResolvedValue(contract);
      prismaMock.membership.findFirst.mockResolvedValue({
        userId: 'user-2',
        organizationId: 'org-1',
      });
      prismaMock.approval.findFirst.mockResolvedValue(null);
      prismaMock.approval.create.mockResolvedValue(approval);

      const result = await service.create('user-1', 'contract-1', {
        approverId: 'user-2',
      });

      expect(result).toEqual(approval);

      expect(prismaMock.approval.create).toHaveBeenCalledWith({
        data: {
          contractId: 'contract-1',
          approverId: 'user-2',
          status: 'PENDING',
        },
      });

      expect(prismaMock.auditLog.create).toHaveBeenCalled();
      expect(prismaMock.notification.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException when contract does not exist', async () => {
      prismaMock.contract.findFirst.mockResolvedValue(null);

      await expect(
        service.create('user-1', 'contract-1', {
          approverId: 'user-2',
        }),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.approval.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when contract is not pending', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'DRAFT',
      });

      await expect(
        service.create('user-1', 'contract-1', {
          approverId: 'user-2',
        }),
      ).rejects.toThrow(ConflictException);

      expect(prismaMock.membership.findFirst).not.toHaveBeenCalled();
      expect(prismaMock.approval.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when approver is not a member', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
      });

      prismaMock.membership.findFirst.mockResolvedValue(null);

      await expect(
        service.create('user-1', 'contract-1', {
          approverId: 'user-2',
        }),
      ).rejects.toThrow(ConflictException);

      expect(prismaMock.approval.findFirst).not.toHaveBeenCalled();
      expect(prismaMock.approval.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when pending approval already exists', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
      });

      prismaMock.membership.findFirst.mockResolvedValue({
        userId: 'user-2',
        organizationId: 'org-1',
      });

      prismaMock.approval.findFirst.mockResolvedValue({
        id: 'approval-1',
        contractId: 'contract-1',
        approverId: 'user-2',
        status: 'PENDING',
      });

      await expect(
        service.create('user-1', 'contract-1', {
          approverId: 'user-2',
        }),
      ).rejects.toThrow(ConflictException);

      expect(prismaMock.approval.create).not.toHaveBeenCalled();
      expect(prismaMock.auditLog.create).not.toHaveBeenCalled();
      expect(prismaMock.notification.create).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when contract belongs to another organization', async () => {
      organizationContextServiceMock.getOrganizationIds.mockResolvedValue([
        'org-1',
      ]);

      prismaMock.contract.findFirst.mockResolvedValue(null);

      await expect(
        service.create('user-1', 'contract-1', {
          approverId: 'user-2',
        }),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.contract.findFirst).toHaveBeenCalledWith({
        where: {
          id: 'contract-1',
          organizationId: {
            in: ['org-1'],
          },
        },
      });

      expect(prismaMock.membership.findFirst).not.toHaveBeenCalled();
      expect(prismaMock.approval.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return approvals for a contract', async () => {
      const contract = {
        id: 'contract-1',
        organizationId: 'org-1',
      };

      const approvals = [
        {
          id: 'approval-1',
          contractId: 'contract-1',
          approverId: 'user-2',
          status: 'PENDING',
        },
      ];

      prismaMock.contract.findFirst.mockResolvedValue(contract);
      prismaMock.approval.findMany.mockResolvedValue(approvals);

      const result = await service.findAll('user-1', 'contract-1');

      expect(result).toEqual(approvals);

      expect(prismaMock.approval.findMany).toHaveBeenCalledWith({
        where: {
          contractId: 'contract-1',
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });

    it('should throw NotFoundException when contract does not exist', async () => {
      prismaMock.contract.findFirst.mockResolvedValue(null);

      await expect(service.findAll('user-1', 'contract-1')).rejects.toThrow(
        NotFoundException,
      );

      expect(prismaMock.approval.findMany).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when contract belongs to another organization', async () => {
      organizationContextServiceMock.getOrganizationIds.mockResolvedValue([
        'org-1',
      ]);

      prismaMock.contract.findFirst.mockResolvedValue(null);

      await expect(service.findAll('user-1', 'contract-1')).rejects.toThrow(
        NotFoundException,
      );

      expect(prismaMock.approval.findMany).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should approve an approval successfully', async () => {
      const contract = {
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
        contractNumber: 'CTR-001',
      };

      const approval = {
        id: 'approval-1',
        contractId: 'contract-1',
        approverId: 'user-1',
        status: 'PENDING',
      };

      const updatedApproval = {
        ...approval,
        status: 'APPROVED',
        comment: 'Looks good',
      };

      prismaMock.contract.findFirst.mockResolvedValue(contract);
      prismaMock.approval.findFirst.mockResolvedValue(approval);
      prismaMock.approval.update.mockResolvedValue(updatedApproval);
      prismaMock.membership.findMany.mockResolvedValue([{ userId: 'user-2' }]);
      prismaMock.notification.createMany.mockResolvedValue({ count: 1 });
      prismaMock.approval.count
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(1);

      const result = await service.update(
        'contract-1',
        'user-1',
        {
          status: 'APPROVED',
          comment: 'Looks good',
        },
        'approval-1',
      );

      expect(result).toEqual({
        approval: updatedApproval,
        contract: null,
      });

      expect(prismaMock.approval.update).toHaveBeenCalledWith({
        where: { id: 'approval-1' },
        data: {
          status: 'APPROVED',
          comment: 'Looks good',
        },
      });

      expect(prismaMock.auditLog.create).toHaveBeenCalled();
      expect(prismaMock.notification.createMany).toHaveBeenCalled();
      expect(prismaMock.contract.update).not.toHaveBeenCalled();

      expect(prismaMock.notification.createMany).toHaveBeenCalledWith({
        data: [
          {
            userId: 'user-2',
            organizationId: 'org-1',
            type: 'APPROVAL_STATUS_CHANGED',
            title: 'Approval Status Changed',
            message: 'Approval for contract CTR-001 was approved',
            entityType: 'APPROVAL',
            entityId: 'approval-1',
          },
        ],
      });
    });

    it('should throw ForbiddenException when actor is not the assigned approver', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
      });

      prismaMock.approval.findFirst.mockResolvedValue({
        id: 'approval-1',
        contractId: 'contract-1',
        approverId: 'user-2',
        status: 'PENDING',
      });

      await expect(
        service.update(
          'contract-1',
          'user-1',
          { status: 'APPROVED' },
          'approval-1',
        ),
      ).rejects.toThrow(ForbiddenException);

      expect(prismaMock.approval.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when approval does not exist', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
      });

      prismaMock.approval.findFirst.mockResolvedValue(null);

      await expect(
        service.update(
          'contract-1',
          'user-1',
          { status: 'APPROVED' },
          'approval-1',
        ),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.approval.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when contract does not exist', async () => {
      prismaMock.contract.findFirst.mockResolvedValue(null);

      await expect(
        service.update(
          'contract-1',
          'user-1',
          { status: 'APPROVED' },
          'approval-1',
        ),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.approval.findFirst).not.toHaveBeenCalled();
      expect(prismaMock.approval.update).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when approval is not pending', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
      });

      prismaMock.approval.findFirst.mockResolvedValue({
        id: 'approval-1',
        contractId: 'contract-1',
        approverId: 'user-1',
        status: 'APPROVED',
      });

      await expect(
        service.update(
          'contract-1',
          'user-1',
          { status: 'REJECTED' },
          'approval-1',
        ),
      ).rejects.toThrow(ConflictException);

      expect(prismaMock.approval.update).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when target status is not APPROVED or REJECTED', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
      });

      prismaMock.approval.findFirst.mockResolvedValue({
        id: 'approval-1',
        contractId: 'contract-1',
        approverId: 'user-1',
        status: 'PENDING',
      });

      await expect(
        service.update(
          'contract-1',
          'user-1',
          { status: 'PENDING' },
          'approval-1',
        ),
      ).rejects.toThrow(ConflictException);

      expect(prismaMock.approval.update).not.toHaveBeenCalled();
    });

    it('should activate contract when all approvals are approved', async () => {
      const contract = {
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
        contractNumber: 'CTR-001',
      };

      const approval = {
        id: 'approval-1',
        contractId: 'contract-1',
        approverId: 'user-1',
        status: 'PENDING',
      };

      const updatedApproval = {
        ...approval,
        status: 'APPROVED',
      };

      const updatedContract = {
        ...contract,
        status: 'ACTIVE',
      };

      prismaMock.contract.findFirst.mockResolvedValue(contract);
      prismaMock.approval.findFirst.mockResolvedValue(approval);
      prismaMock.approval.update.mockResolvedValue(updatedApproval);
      prismaMock.membership.findMany.mockResolvedValue([]);
      prismaMock.approval.count
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(0);
      prismaMock.contract.update.mockResolvedValue(updatedContract);

      const result = await service.update(
        'contract-1',
        'user-1',
        { status: 'APPROVED' },
        'approval-1',
      );

      expect(result).toEqual({
        contract: updatedContract,
        approval: updatedApproval,
      });

      expect(prismaMock.contract.update).toHaveBeenCalledWith({
        where: { id: 'contract-1' },
        data: { status: 'ACTIVE' },
      });

      expect(prismaMock.auditLog.create).toHaveBeenCalledTimes(2);
    });

    it('should not activate contract when there are no approvals', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
      });

      prismaMock.approval.findFirst.mockResolvedValue({
        id: 'approval-1',
        contractId: 'contract-1',
        approverId: 'user-1',
        status: 'PENDING',
      });

      prismaMock.approval.update.mockResolvedValue({
        id: 'approval-1',
        status: 'APPROVED',
      });

      prismaMock.membership.findMany.mockResolvedValue([]);

      prismaMock.approval.count
        .mockResolvedValueOnce(0)
        .mockResolvedValueOnce(0);

      const result = await service.update(
        'contract-1',
        'user-1',
        { status: 'APPROVED' },
        'approval-1',
      );

      expect(result.contract).toBeNull();
      expect(prismaMock.contract.update).not.toHaveBeenCalled();
    });

    it('should not create notifications when there are no other members', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
      });

      prismaMock.approval.findFirst.mockResolvedValue({
        id: 'approval-1',
        contractId: 'contract-1',
        approverId: 'user-1',
        status: 'PENDING',
      });

      prismaMock.approval.update.mockResolvedValue({
        id: 'approval-1',
        status: 'REJECTED',
      });

      prismaMock.membership.findMany.mockResolvedValue([]);

      const result = await service.update(
        'contract-1',
        'user-1',
        { status: 'REJECTED' },
        'approval-1',
      );

      expect(result.approval.status).toBe('REJECTED');
      expect(prismaMock.notification.createMany).not.toHaveBeenCalled();
      expect(prismaMock.contract.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when actor has no access to contract organization', async () => {
      organizationContextServiceMock.getOrganizationIds.mockResolvedValue([]);

      prismaMock.contract.findFirst.mockResolvedValue(null);

      await expect(
        service.update(
          'contract-1',
          'user-1',
          { status: 'APPROVED' },
          'approval-1',
        ),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.approval.findFirst).not.toHaveBeenCalled();
      expect(prismaMock.approval.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when approval does not belong to contract', async () => {
      prismaMock.contract.findFirst.mockResolvedValue({
        id: 'contract-1',
        organizationId: 'org-1',
        status: 'PENDING',
      });

      prismaMock.approval.findFirst.mockResolvedValue(null);

      await expect(
        service.update(
          'contract-1',
          'user-1',
          { status: 'APPROVED' },
          'approval-1',
        ),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.approval.update).not.toHaveBeenCalled();
    });
  });
});
