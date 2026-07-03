import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JobOffersService } from '../job-offers/job-offers.service';
import { ScoringService } from '../scoring/scoring.service';
import { JobSourceType, ScrapingStatus } from '@prisma/client';
import { CreateJobOfferDto } from '../job-offers/dto/create-job-offer.dto';

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);

  constructor(
    private prisma: PrismaService,
    private jobOffersService: JobOffersService,
    private scoringService: ScoringService,
  ) {}

  async ingestManual(sourceId: string, offers: CreateJobOfferDto[]) {
    const log = await this.prisma.scrapingLog.create({
      data: { sourceId, status: ScrapingStatus.SUCCESS, startedAt: new Date() },
    });

    let offersNew = 0;
    const errors: string[] = [];

    for (const offerData of offers) {
      try {
        const { isDuplicate } = await this.jobOffersService.create({ ...offerData, sourceId });
        if (!isDuplicate) offersNew++;
      } catch (e) {
        errors.push(`Error ingesting offer: ${e}`);
      }
    }

    await this.prisma.scrapingLog.update({
      where: { id: log.id },
      data: {
        status: errors.length > 0 ? ScrapingStatus.PARTIAL : ScrapingStatus.SUCCESS,
        finishedAt: new Date(),
        offersFound: offers.length,
        offersNew,
        errorMessage: errors.length > 0 ? errors.join('\n') : null,
      },
    });

    await this.scoreNewOffersForAllUsers(offersNew > 0);

    return { offersFound: offers.length, offersNew, errors };
  }

  async scoreNewOffersForAllUsers(hasNew: boolean) {
    if (!hasNew) return;

    const users = await this.prisma.user.findMany({
      where: { isActive: true },
      include: { profile: true },
    });

    for (const user of users) {
      if (!user.profile) continue;

      const unseenOffers = await this.prisma.jobOffer.findMany({
        where: {
          isActive: true,
          userJobOffers: { none: { userId: user.id } },
        },
        take: 100,
        orderBy: { detectedAt: 'desc' },
      });

      for (const offer of unseenOffers) {
        const { score, explanation } = this.scoringService.scoreOffer(offer, user.profile);
        await this.prisma.userJobOffer.create({
          data: {
            userId: user.id,
            jobOfferId: offer.id,
            score,
            scoreExplanation: explanation as any,
          },
        });
      }
    }
  }

  async getScrapingLogs(sourceId?: string) {
    return this.prisma.scrapingLog.findMany({
      where: sourceId ? { sourceId } : undefined,
      orderBy: { startedAt: 'desc' },
      take: 50,
      include: { source: { select: { name: true } } },
    });
  }
}
