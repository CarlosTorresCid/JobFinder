import {
  Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards,
} from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JobOfferStatus } from '@prisma/client';

@Controller('applications')
@UseGuards(JwtAuthGuard)
export class ApplicationsController {
  constructor(private service: ApplicationsService) {}

  @Get()
  findAll(@CurrentUser() user: any, @Query('status') status?: JobOfferStatus) {
    if (status) return this.service.findByStatus(user.id, status);
    return this.service.findAllByUser(user.id);
  }

  @Get('kanban')
  getKanban(@CurrentUser() user: any) {
    return this.service.getKanbanBoard(user.id);
  }

  @Post()
  create(@CurrentUser() user: any, @Body() dto: CreateApplicationDto) {
    return this.service.create(user.id, dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @CurrentUser() user: any, @Body() dto: Partial<CreateApplicationDto>) {
    return this.service.update(id, user.id, dto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body('status') status: JobOfferStatus,
  ) {
    return this.service.updateStatus(id, user.id, status);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.service.remove(id, user.id);
  }
}
