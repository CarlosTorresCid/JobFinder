import { Controller, Post, Get, Body, Query, UseGuards } from '@nestjs/common';
import { IngestionService } from './ingestion.service';
import { CreateJobOfferDto } from '../job-offers/dto/create-job-offer.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('ingestion')
@UseGuards(JwtAuthGuard)
export class IngestionController {
  constructor(private service: IngestionService) {}

  @Post('manual')
  ingestManual(@Body() body: { sourceId: string; offers: CreateJobOfferDto[] }) {
    return this.service.ingestManual(body.sourceId, body.offers);
  }

  @Get('logs')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  getLogs(@Query('sourceId') sourceId?: string) {
    return this.service.getScrapingLogs(sourceId);
  }
}
