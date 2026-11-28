import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { OrganizationSettingsService } from './organization-settings.service.js';
import { UpdateOrganizationDto } from './dto/update-organization.dto.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth/jwt-auth.guard.js';

@Controller('organization-settings')
@UseGuards(JwtAuthGuard)
export class OrganizationSettingsController {
  constructor(
    private readonly organizationSettingsService: OrganizationSettingsService,
  ) {}

  @Get()
  getSettings(@Req() req: any) {
    return this.organizationSettingsService.getSettings(req.user.userId);
  }

  @Patch()
  updateSettings(@Req() req: any, @Body() dto: UpdateOrganizationDto) {
    return this.organizationSettingsService.updateSettings(
      req.user.userId,
      dto,
    );
  }
}
