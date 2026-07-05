import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { DAILY_DIGEST_QUEUE } from './digest.constants';

@Injectable()
export class DigestScheduler {
  constructor(@InjectQueue(DAILY_DIGEST_QUEUE) private readonly queue: Queue) {}

  @Cron('0 8 * * *')
  async scheduleDailyDigest() {
    await this.queue.add(
      'send-digest',
      {},
      { removeOnComplete: true, removeOnFail: 100 },
    );
  }
}
