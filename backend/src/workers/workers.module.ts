import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { DailyDigestProcessor, DAILY_DIGEST_QUEUE } from './daily-digest.processor';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: DAILY_DIGEST_QUEUE }),
    NotificationsModule,
  ],
  providers: [DailyDigestProcessor],
  exports: [BullModule],
})
export class WorkersModule {}
