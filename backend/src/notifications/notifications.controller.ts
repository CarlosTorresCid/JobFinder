import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CreateChannelDto } from './dto/create-channel.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(
    private notificationsService: NotificationsService,
    private prisma: PrismaService,
  ) {}

  @Get('channels')
  getChannels(@CurrentUser() user: any) {
    return this.prisma.notificationChannel.findMany({ where: { userId: user.id } });
  }

  @Post('channels')
  createChannel(@CurrentUser() user: any, @Body() dto: CreateChannelDto) {
    return this.prisma.notificationChannel.upsert({
      where: { userId_type: { userId: user.id, type: dto.type } },
      create: { ...dto, userId: user.id },
      update: dto,
    });
  }

  @Patch('channels/:id/toggle')
  async toggleChannel(@Param('id') id: string, @CurrentUser() user: any) {
    const ch = await this.prisma.notificationChannel.findFirst({ where: { id, userId: user.id } });
    return this.prisma.notificationChannel.update({
      where: { id },
      data: { enabled: !ch?.enabled },
    });
  }

  @Delete('channels/:id')
  deleteChannel(@Param('id') id: string, @CurrentUser() user: any) {
    return this.prisma.notificationChannel.deleteMany({ where: { id, userId: user.id } });
  }

  @Get('logs')
  getLogs(@CurrentUser() user: any) {
    return this.prisma.notificationLog.findMany({
      where: { userId: user.id },
      orderBy: { sentAt: 'desc' },
      take: 50,
    });
  }

  @Post('test')
  async sendTest(@CurrentUser() user: any) {
    const digest = await this.notificationsService.buildDailyDigest(user.id);
    await this.notificationsService.sendToUser(user.id, {
      subject: 'JobFinder — Test de notificación',
      text: digest,
      html: `<pre>${digest}</pre>`,
    });
    return { message: 'Test notification sent' };
  }
}
