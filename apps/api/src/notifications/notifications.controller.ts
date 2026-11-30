import { Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Patch, Query, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth/jwt-auth.guard.js";
import { NotificationsService } from "./notifications.service.js";

@Controller('notifications')
@UseGuards(JwtAuthGuard)

export class NotificationsController {
    constructor(private readonly notificationsService: NotificationsService) {}

    @Get()
    findAll(
        @Req() req: {user: {userId: string}},
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
        @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number
    ) {
        return this.notificationsService.findAll(
            req.user.userId,
            page,
            Math.min(Math.max(limit, 1), 100)
        );
    }

    @Patch(':id/read')
    markAsRead(
        @Req() req: {user: {userId: string}},
        @Param('id') id: string
    ) {
        return this.notificationsService.markAsRead(req.user.userId, id)
    }

    @Patch('read-all')
    markAllAsRead(@Req() req: {user: {userId: string}}) {
        return this.notificationsService.markAllAsRead(req.user.userId);
    }
}