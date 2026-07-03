import {
  Controller, Get, Post, Patch, Param, Body, Query, UseGuards,
} from '@nestjs/common';
import { JobOffersService } from './job-offers.service';
import { CreateJobOfferDto } from './dto/create-job-offer.dto';
import { FilterJobOffersDto } from './dto/filter-job-offers.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JobOfferStatus } from '@prisma/client';

@Controller('job-offers')
@UseGuards(JwtAuthGuard)
export class JobOffersController {
  constructor(private service: JobOffersService) {}

  @Get()
  findAll(@CurrentUser() user: any, @Query() filters: FilterJobOffersDto) {
    return this.service.findAllForUser(user.id, filters);
  }

  @Get('stats')
  getStats(@CurrentUser() user: any) {
    return this.service.getStats(user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.service.findOne(id, user.id);
  }

  @Post()
  create(@Body() dto: CreateJobOfferDto) {
    return this.service.create(dto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() body: { status: JobOfferStatus; notes?: string },
  ) {
    return this.service.updateUserStatus(user.id, id, body.status, body.notes);
  }
}
