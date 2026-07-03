import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobSourceDto } from './dto/create-job-source.dto';

@Injectable()
export class JobSourcesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.jobSource.findMany({ orderBy: { name: 'asc' } });
  }

  async findOne(id: string) {
    const source = await this.prisma.jobSource.findUnique({ where: { id } });
    if (!source) throw new NotFoundException('Job source not found');
    return source;
  }

  async create(dto: CreateJobSourceDto) {
    return this.prisma.jobSource.create({ data: dto });
  }

  async update(id: string, dto: Partial<CreateJobSourceDto>) {
    await this.findOne(id);
    return this.prisma.jobSource.update({ where: { id }, data: dto });
  }

  async toggleEnabled(id: string) {
    const source = await this.findOne(id);
    return this.prisma.jobSource.update({
      where: { id },
      data: { enabled: !source.enabled },
    });
  }
}
