import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import { UpdateOrganizationDto } from "./dto/update-organization.dto.js";

@Injectable()
export class OrganizationSettingsService {
    constructor(private readonly prisma: PrismaService){}

    async getSettings(userId: string) {
        const membership = await this.prisma.membership.findFirst({
            where: {
                userId: userId
            },
            include: {
                organization: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        createdAt: true
                    }
                }
            }
        })

        if(!membership) throw new NotFoundException("Organization not found")

        return {
            ...membership.organization,
            role: membership.role
        }    
    }

    async updateSettings(userId: string, dto: UpdateOrganizationDto) {
        const membership = await this.prisma.membership.findFirst({
            where: {userId: userId},
            select: {
                organizationId: true,
                role: true
            }
        })

        if(!membership) throw new NotFoundException("Organization not found")
            
        if(membership.role !== "OWNER" && membership.role !== "ADMIN") {
            throw new ForbiddenException("You do not have permission to update organization settings")
        }

        return this.prisma.organization.update({
            where: {id: membership.organizationId},
            data: {name: dto.name.trim()},
            select: {
                id: true,
                name: true,
                slug: true,
                updatedAt: true
            }
        })
    }
}