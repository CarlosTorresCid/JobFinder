import {
  IsString, IsOptional, IsEnum, IsArray, IsInt, IsBoolean, Min,
} from 'class-validator';
import { WorkMode, Seniority, NotificationChannelType } from '@prisma/client';

export class CreateSearchPreferenceDto {
  @IsString()
  name: string;

  @IsArray()
  @IsString({ each: true })
  keywords: string[];

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(WorkMode, { each: true })
  modes?: WorkMode[];

  @IsOptional()
  @IsArray()
  @IsEnum(Seniority, { each: true })
  seniority?: Seniority[];

  @IsOptional()
  @IsInt()
  @Min(0)
  minSalary?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  sourceIds?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludedKeywords?: string[];

  @IsOptional()
  @IsEnum(NotificationChannelType)
  notificationChannel?: NotificationChannelType;

  @IsOptional()
  @IsString()
  frequency?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
