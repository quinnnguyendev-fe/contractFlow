import { Module } from '@nestjs/common';
import { OrganizationContextService } from './organization-context/organization-context.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { OrganizationSettingsService } from './organization-settings/organization-settings.service.js';
import { OrganizationSettingsController } from './organization-settings/organization-settings.controller.js';

@Module({
  imports: [PrismaModule],
  controllers: [OrganizationSettingsController],
  providers: [OrganizationContextService, OrganizationSettingsService],
  exports: [OrganizationContextService],
})
export class OrganizationModule {}
