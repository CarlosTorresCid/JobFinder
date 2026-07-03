import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { JobSourcesService } from './job-sources.service';
import { CreateJobSourceDto } from './dto/create-job-source.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('job-sources')
@UseGuards(JwtAuthGuard)
export class JobSourcesController {
  constructor(private service: JobSourcesService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateJobSourceDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() dto: Partial<CreateJobSourceDto>) {
    return this.service.update(id, dto);
  }

  @Patch(':id/toggle')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  toggle(@Param('id') id: string) {
    return this.service.toggleEnabled(id);
  }
}
