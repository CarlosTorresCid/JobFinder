import { Injectable } from '@nestjs/common';
import { JobConnector, ConnectorResult } from './job-connector.interface';
import { CreateJobOfferDto } from '../../job-offers/dto/create-job-offer.dto';

@Injectable()
export class ManualConnector implements JobConnector {
  readonly sourceId: string;

  constructor(sourceId: string) {
    this.sourceId = sourceId;
  }

  async fetchOffers(offers: CreateJobOfferDto[] = []): Promise<ConnectorResult> {
    return {
      offers: offers.map((o) => ({ ...o, sourceId: this.sourceId })),
      errors: [],
      sourceId: this.sourceId,
    };
  }
}
