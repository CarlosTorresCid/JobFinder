import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSearchPreferenceDto } from './dto/create-search-preference.dto';

@Injectable()
export class SearchPreferencesService {
  constructor(private prisma: PrismaService) {}

  async findAllByUser(userId: string) {
    return this.prisma.searchPreference.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const pref = await this.prisma.searchPreference.findUnique({ where: { id } });
    if (!pref) throw new NotFoundException('Search preference not found');
    if (pref.userId !== userId) throw new ForbiddenException();
    return pref;
  }

  async create(userId: string, dto: CreateSearchPreferenceDto) {
    return this.prisma.searchPreference.create({
      data: {
        ...dto,
        userId,
        keywords: dto.keywords,
        modes: dto.modes ?? [],
        seniority: dto.seniority ?? [],
        sourceIds: dto.sourceIds ?? [],
        excludedKeywords: dto.excludedKeywords ?? [],
      },
    });
  }

  async update(id: string, userId: string, dto: Partial<CreateSearchPreferenceDto>) {
    await this.findOne(id, userId);
    return this.prisma.searchPreference.update({ where: { id }, data: dto });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.prisma.searchPreference.delete({ where: { id } });
  }

  async toggle(id: string, userId: string) {
    const pref = await this.findOne(id, userId);
    return this.prisma.searchPreference.update({
      where: { id },
      data: { active: !pref.active },
    });
  }
}
