import { CreateJobOfferDto } from '../../job-offers/dto/create-job-offer.dto';

export interface ConnectorResult {
  offers: CreateJobOfferDto[];
  errors: string[];
  sourceId: string;
}

export interface JobConnector {
  readonly sourceId: string;
  fetchOffers(config?: Record<string, any>): Promise<ConnectorResult>;
}
