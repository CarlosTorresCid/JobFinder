import {
  IsString,
  IsOptional,
  IsEnum,
  IsInt,
  IsArray,
  IsUrl,
  IsDateString,
  Min,
} from 'class-validator';
import { WorkMode, Seniority } from '@prisma/client';

export class CreateJobOfferDto {
  @IsString()
  sourceId: string;

  @IsOptional()
  @IsString()
  externalId?: string;

  @IsString()
  title: string;

  @IsString()
  company: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsEnum(WorkMode)
  mode?: WorkMode;

  @IsOptional()
  @IsInt()
  @Min(0)
  salaryMin?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  salaryMax?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  requirements?: string;

  @IsString()
  url: string;

  @IsOptional()
  @IsDateString()
  publishedAt?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  technologies?: string[];

  @IsOptional()
  @IsEnum(Seniority)
  seniority?: Seniority;
}
