import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { OrganizationContextService } from "../organization/organization-context/organization-context.service.js";

@Injectable()
export class NotificationsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly organizationContextService: OrganizationContextService
    ) {}

    async findAll(userId: string, page = 1, limit = 20) {
        const organizationIds = await this.organizationContextService.getOrganizationIds(userId)
        const skip = (page - 1) * limit

        const where = {
            userId,
            organizationId: {in: organizationIds}
        }

        const [data, total, unreadCount] = await Promise.all([
            this.prisma.notification.findMany({
                where,
                orderBy: { createdAt: "desc"},
                skip,
                take: limit
            }),
            this.prisma.notification.count({where}),
            this.prisma.notification.count({
                where: {...where, isRead: false}
            })
        ])

        return {
            data,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                unreadCount
            }
        }
    }

    async markAsRead(userId: string, notificationId: string) {
        const organizationIds = await this.organizationContextService.getOrganizationIds(userId)
        const notification = await this.prisma.notification.findFirst({
            where: {
                id: notificationId,
                userId,
                organizationId: { in: organizationIds }
            }
        })

        if(!notification) {
            throw new NotFoundException("Notification not found")
        }

        if(notification.isRead) {
            return notification
        }

        return this.prisma.notification.update({
            where: { id: notificationId },
            data: { 
                isRead: true,
                readAt: new Date()
            }
        })
    }

    async markAllAsRead(userId: string) {
        const organizationId = await this.organizationContextService.getOrganizationIds(userId)
        const result = await this.prisma.notification.updateMany({
            where: {
                userId,
                organizationId: {in: organizationId},
                isRead: false
            }, data: {
                isRead: true,
                readAt: new Date()
            }
        })

        return {
            message: "All notifications marked as read",
            count: result.count
        }
    }
}