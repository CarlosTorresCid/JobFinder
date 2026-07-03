import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { JobOfferStatus } from '@prisma/client';

@Injectable()
export class ApplicationsService {
  constructor(private prisma: PrismaService) {}

  async findAllByUser(userId: string) {
    return this.prisma.applicationProcess.findMany({
      where: { userId },
      include: { jobOffer: { select: { id: true, title: true, company: true, url: true } } },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findByStatus(userId: string, status: JobOfferStatus) {
    return this.prisma.applicationProcess.findMany({
      where: { userId, status },
      include: { jobOffer: { select: { id: true, title: true, url: true } } },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async create(userId: string, dto: CreateApplicationDto) {
    return this.prisma.applicationProcess.create({
      data: {
        ...dto,
        userId,
        nextActionDate: dto.nextActionDate ? new Date(dto.nextActionDate) : null,
        status: dto.status ?? JobOfferStatus.APPLIED,
      },
    });
  }

  async update(id: string, userId: string, dto: Partial<CreateApplicationDto>) {
    await this.ensureOwnership(id, userId);
    return this.prisma.applicationProcess.update({
      where: { id },
      data: {
        ...dto,
        nextActionDate: dto.nextActionDate ? new Date(dto.nextActionDate) : undefined,
      },
    });
  }

  async updateStatus(id: string, userId: string, status: JobOfferStatus) {
    await this.ensureOwnership(id, userId);
    return this.prisma.applicationProcess.update({ where: { id }, data: { status } });
  }

  async remove(id: string, userId: string) {
    await this.ensureOwnership(id, userId);
    return this.prisma.applicationProcess.delete({ where: { id } });
  }

  async getKanbanBoard(userId: string) {
    const applications = await this.prisma.applicationProcess.findMany({
      where: { userId },
      include: { jobOffer: { select: { id: true, title: true, url: true } } },
      orderBy: { updatedAt: 'desc' },
    });

    const board: Record<string, typeof applications> = {};
    const statuses = Object.values(JobOfferStatus);
    for (const s of statuses) board[s] = [];

    for (const app of applications) {
      board[app.status].push(app);
    }

    return board;
  }

  private async ensureOwnership(id: string, userId: string) {
    const app = await this.prisma.applicationProcess.findUnique({ where: { id } });
    if (!app) throw new NotFoundException('Application not found');
    if (app.userId !== userId) throw new ForbiddenException();
    return app;
  }
}
