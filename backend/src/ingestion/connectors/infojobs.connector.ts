import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { JobConnector, ConnectorResult } from './job-connector.interface';
import { CreateJobOfferDto } from '../../job-offers/dto/create-job-offer.dto';
import { WorkMode, Seniority } from '@prisma/client';

const INFOJOBS_API_URL = 'https://api.infojobs.net/api/7/offer';

@Injectable()
export class InfoJobsConnector implements JobConnector {
  private readonly logger = new Logger(InfoJobsConnector.name);
  readonly sourceId: string;

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
    sourceId: string,
  ) {
    this.sourceId = sourceId;
  }

  private normalizeMode(teleworking: string | null): WorkMode | undefined {
    if (!teleworking) return undefined;
    const t = teleworking.toLowerCase();
    if (t.includes('total') || t.includes('100%') || t.includes('remoto')) return WorkMode.REMOTE;
    if (t.includes('parcial') || t.includes('h%c3%adbrido') || t.includes('hibrido')) return WorkMode.HYBRID;
    return WorkMode.ONSITE;
  }

  private normalizeSeniority(experience: string | null): Seniority | undefined {
    if (!experience) return undefined;
    const e = experience.toLowerCase();
    if (e.includes('sin experiencia') || e.includes('prácticas')) return Seniority.TRAINEE;
    if (e.includes('1') || e.includes('2')) return Seniority.JUNIOR;
    if (e.includes('3') || e.includes('4') || e.includes('5')) return Seniority.MID;
    if (e.includes('6') || e.includes('7') || e.includes('8') || e.includes('más')) return Seniority.SENIOR;
    return undefined;
  }

  async fetchOffers(config: Record<string, any> = {}): Promise<ConnectorResult> {
    const clientId = this.configService.get('INFOJOBS_CLIENT_ID');
    const clientSecret = this.configService.get('INFOJOBS_CLIENT_SECRET');

    if (!clientId || !clientSecret) {
      this.logger.warn('InfoJobs API credentials not configured. Skipping.');
      return { offers: [], errors: ['InfoJobs credentials not configured'], sourceId: this.sourceId };
    }

    const errors: string[] = [];
    const offers: CreateJobOfferDto[] = [];

    try {
      const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
      const params = {
        q: config.keywords ?? '',
        province: config.province ?? '',
        workday: config.workday ?? '',
        maxResults: config.maxResults ?? 20,
        page: config.page ?? 1,
      };

      const response = await firstValueFrom(
        this.httpService.get(INFOJOBS_API_URL, {
          headers: { Authorization: `Basic ${credentials}` },
          params,
        }),
      );

      const items = response.data?.items ?? [];

      for (const item of items) {
        try {
          offers.push({
            sourceId: this.sourceId,
            externalId: String(item.id),
            title: item.title,
            company: item.company?.name ?? 'Unknown',
            location: item.province?.value ?? item.city,
            mode: this.normalizeMode(item.teleworking?.value),
            salaryMin: item.salaryMin?.value,
            salaryMax: item.salaryMax?.value,
            description: item.description,
            requirements: item.requirementMin,
            url: item.link,
            publishedAt: item.published,
            technologies: item.skillsList?.map((s: any) => s.skill) ?? [],
            seniority: this.normalizeSeniority(item.minRequirements),
          });
        } catch (e) {
          errors.push(`Failed to parse offer ${item.id}: ${e}`);
        }
      }
    } catch (error) {
      this.logger.error('InfoJobs API error', error);
      errors.push(`InfoJobs API error: ${error}`);
    }

    return { offers, errors, sourceId: this.sourceId };
  }
}
