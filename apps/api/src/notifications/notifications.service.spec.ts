import { Test, TestingModule } from "@nestjs/testing"
import { NotificationsService } from "./notifications.service.js"
import { PrismaService } from "../prisma/prisma.service.js"
import { OrganizationContextService } from "../organization/organization-context/organization-context.service.js"
import { NotFoundException } from "@nestjs/common"

describe('NotificationsService', () => {
    let service: NotificationsService

    const prismaMock = {
        notification: {
            findMany: vi.fn(),
            findFirst: vi.fn(),
            count: vi.fn(),
            update: vi.fn(),
            updateMany: vi.fn()
        }
    }

    const organizationContextServiceMock = {
        getOrganizationIds: vi.fn()
    }

    beforeEach(async () => {
        vi.clearAllMocks()

        organizationContextServiceMock.getOrganizationIds.mockResolvedValue(['org-1'])

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                NotificationsService,
                {provide: PrismaService, useValue: prismaMock},
                {provide: OrganizationContextService, useValue: organizationContextServiceMock}
            ]
        }).compile()

        service = module.get<NotificationsService>(NotificationsService)
    })

    it('shoule filter notifications by user and organizations', async () => {
        prismaMock.notification.findMany.mockResolvedValue([])
        prismaMock.notification.count
            .mockResolvedValueOnce(0)
            .mockResolvedValueOnce(0)

        await service.findAll('user-1')

        expect(prismaMock.notification.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {
                    userId: 'user-1',
                    organizationId: {in: ['org-1']}
                }
            })
        )
    })

    it('should not mark another user notificatons as read', async () => {
        prismaMock.notification.findFirst.mockResolvedValue(null)

        await expect(
            service.markAsRead('user-1', 'notification-1')
        ).rejects.toBeInstanceOf(NotFoundException)

        expect(prismaMock.notification.update).not.toHaveBeenCalled()
    })

    it('should mark only unread notifications of the user and organization as read', async () => {
        prismaMock.notification.updateMany.mockResolvedValue({count: 2})

        const result = await service.markAllAsRead('user-1')

        expect(prismaMock.notification.updateMany).toHaveBeenCalledWith({
            where: {
                userId: 'user-1',
                organizationId: {in: ['org-1']},
                isRead: false
            },
            data: expect.objectContaining({
                isRead: true
            })

        })
        expect(result.count).toBe(2)
    })
})