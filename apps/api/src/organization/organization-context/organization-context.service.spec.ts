import { UnauthorizedException } from "@nestjs/common"
import { PrismaService } from "../../prisma/prisma.service.js"
import { OrganizationContextService } from "./organization-context.service.js"

describe('OrganizationContextService', () => {
    const prismaMock = {
        membership: {
            findMany: vi.fn(),
            findUnique: vi.fn()
        }
    }

    let service: OrganizationContextService

    beforeEach(() => {
        vi.clearAllMocks()

        service = new OrganizationContextService(
            prismaMock as unknown as PrismaService
        )
    })

    describe('getOrganizationIds', () => {
        it('should return organization IDs', async () => {
            prismaMock.membership.findMany.mockResolvedValue([
                {organizationId: 'org-1'},
                {organizationId: 'org-2'},
            ])

            const result = await service.getOrganizationIds('user-1')

            expect(result).toEqual(['org-1', 'org-2'])
        })

        it('should throw UnauthorizedException when user has no organization', async () => {
            prismaMock.membership.findMany.mockResolvedValue([])

            await expect(service.getOrganizationIds('user-1')).rejects.toBeInstanceOf(UnauthorizedException)

            expect(prismaMock.membership.findMany).toHaveBeenCalledWith({
                where: {
                    userId: 'user-1'
                },
                select: {
                    organizationId: true
                }
            })
        })
    })

    describe('hasMembership', () => {
        it('should return true when membership exists', async () => {
            prismaMock.membership.findUnique.mockResolvedValue({ id: 'membership-1' })

            const result = await service.hasMembership('user-1', 'org-1')
            expect(result).toBe(true)
        })

        it('should return false when membership does not exist', async () => {
            prismaMock.membership.findUnique.mockResolvedValue(null)
            const result = await service.hasMembership('user-1', 'org-1')
            expect(result).toBe(false)
        })
    })
})