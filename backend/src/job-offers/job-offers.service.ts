import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobOfferDto } from './dto/create-job-offer.dto';
import { FilterJobOffersDto } from './dto/filter-job-offers.dto';
import { JobOfferStatus } from '@prisma/client';
import * as crypto from 'crypto';

@Injectable()
export class JobOffersService {
  constructor(private prisma: PrismaService) {}

  private buildHash(dto: CreateJobOfferDto): string {
    const normalized = `${dto.title.toLowerCase().trim()}|${dto.company.toLowerCase().trim()}|${dto.url.trim()}`;
    return crypto.createHash('sha256').update(normalized).digest('hex');
  }

  async create(dto: CreateJobOfferDto) {
    const hash = this.buildHash(dto);

    const existing = await this.prisma.jobOffer.findUnique({ where: { hash } });
    if (existing) return { offer: existing, isDuplicate: true };

    const offer = await this.prisma.jobOffer.create({
      data: {
        ...dto,
        publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : null,
        technologies: dto.technologies ?? [],
        hash,
      },
    });
    return { offer, isDuplicate: false };
  }

  async findAllForUser(userId: string, filters: FilterJobOffersDto) {
    const { page = 1, limit = 20, sortBy = 'detectedAt', sortOrder = 'desc', search, mode, seniority, status, sourceId, company, minScore } = filters;
    const skip = (page - 1) * limit;

    const where: any = {
      isActive: true,
      ...(mode && { mode }),
      ...(seniority && { seniority }),
      ...(sourceId && { sourceId }),
      ...(company && { company: { contains: company, mode: 'insensitive' } }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { company: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const userOfferWhere: any = {
      userId,
      ...(status && { status }),
      ...(minScore && { score: { gte: minScore } }),
    };

    const [offers, total] = await Promise.all([
      this.prisma.jobOffer.findMany({
        where,
        include: {
          source: { select: { id: true, name: true, type: true } },
          userJobOffers: {
            where: { userId },
            select: { id: true, score: true, scoreExplanation: true, status: true, savedAt: true, appliedAt: true },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.jobOffer.count({ where }),
    ]);

    return {
      data: offers,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, userId: string) {
    const offer = await this.prisma.jobOffer.findUnique({
      where: { id },
      include: {
        source: true,
        userJobOffers: {
          where: { userId },
        },
      },
    });
    if (!offer) throw new NotFoundException('Job offer not found');

    if (offer.userJobOffers.length > 0 && offer.userJobOffers[0].status === 'NEW') {
      await this.prisma.userJobOffer.update({
        where: { id: offer.userJobOffers[0].id },
        data: { status: JobOfferStatus.VIEWED },
      });
    }

    return offer;
  }

  async updateUserStatus(userId: string, jobOfferId: string, status: JobOfferStatus, notes?: string) {
    const offer = await this.prisma.jobOffer.findUnique({ where: { id: jobOfferId } });
    if (!offer) throw new NotFoundException('Job offer not found');

    const data: any = { status, notes };
    if (status === JobOfferStatus.SAVED) data.savedAt = new Date();
    if (status === JobOfferStatus.APPLIED) data.appliedAt = new Date();

    return this.prisma.userJobOffer.upsert({
      where: { userId_jobOfferId: { userId, jobOfferId } },
      create: { userId, jobOfferId, status, notes },
      update: data,
    });
  }

  async getStats(userId: string) {
    const statusCounts = await this.prisma.userJobOffer.groupBy({
      by: ['status'],
      where: { userId },
      _count: true,
    });

    const recentOffers = await this.prisma.userJobOffer.count({
      where: {
        userId,
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    });

    return { statusCounts, recentOffers };
  }
}
