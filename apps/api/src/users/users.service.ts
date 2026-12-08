import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrganizationContextService } from '../organization/organization-context/organization-context.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import * as bcrypt from 'bcrypt';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly organizationContext: OrganizationContextService,
  ) {}

  async findAll(userId: string) {
    const organizationIds =
      await this.organizationContext.getOrganizationIds(userId);

    if (organizationIds.length === 0) {
      return [];
    }

    return this.prisma.user.findMany({
      where: {
        memberships: {
          some: {
            organizationId: {
              in: organizationIds,
            },
          },
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        memberships: {
          where: {
            organizationId: {
              in: organizationIds,
            },
          },
          select: {
            role: true,
            organizationId: true,
          },
        },
      },
      orderBy: {
        email: 'asc',
      },
    });
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
      },
    });

    if (!user) throw new NotFoundException('User not found');

    return this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        name: dto.name.trim(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        updatedAt: true,
      },
    });
  }

  async create(userId: string, organizationId: string, dto: CreateUserDto) {
    const hasMembership = await this.organizationContext.hasMembership(
      userId,
      organizationId,
    );

    if (!hasMembership) {
      throw new NotFoundException('Organization not found');
    }

    const existingUser = await this.prisma.user.findUnique({
      where: {
        email: dto.email,
      },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    return this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        passwordHash,
        memberships: {
          create: {
            organizationId: organizationId,
            role: dto.role,
          },
        },
      },
      select: {
        id: true,
        email: true,
        memberships: {
          where: {
            organizationId,
          },
          select: {
            role: true,
            organizationId: true,
          },
        },
      },
    });
  }
}
