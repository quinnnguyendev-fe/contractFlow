import { Module } from "@nestjs/common";
import { OrganizationModule } from "../organization/organization.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { NotificationsService } from "./notifications.service.js";
import { NotificationsController } from './notifications.controller.js';

@Module({
    imports: [PrismaModule, OrganizationModule],
    controllers: [NotificationsController],
    providers: [NotificationsService],
    exports: [NotificationsService]
})

export class NotificationsModule {}