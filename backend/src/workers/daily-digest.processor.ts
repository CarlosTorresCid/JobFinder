import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

export const DAILY_DIGEST_QUEUE = 'daily-digest';

@Processor(DAILY_DIGEST_QUEUE)
export class DailyDigestProcessor extends WorkerHost {
  private readonly logger = new Logger(DailyDigestProcessor.name);

  constructor(
    private notificationsService: NotificationsService,
    private prisma: PrismaService,
  ) {
    super();
  }

  async process(job: Job) {
    this.logger.log(`Processing daily digest job ${job.id}`);

    const users = await this.prisma.user.findMany({
      where: { isActive: true },
      include: { notificationChannels: { where: { enabled: true } } },
    });

    let sent = 0;
    let errors = 0;

    for (const user of users) {
      if (user.notificationChannels.length === 0) continue;

      try {
        const digest = await this.notificationsService.buildDailyDigest(user.id);
        await this.notificationsService.sendToUser(user.id, {
          subject: `JobFinder — Resumen diario ${new Date().toLocaleDateString('es-ES')}`,
          text: digest,
          html: `<pre style="font-family:sans-serif">${digest}</pre>`,
        });
        sent++;
      } catch (e) {
        errors++;
        this.logger.error(`Failed to send digest to user ${user.id}: ${e}`);
      }
    }

    this.logger.log(`Daily digest sent to ${sent} users, ${errors} errors`);
    return { sent, errors };
  }
}
