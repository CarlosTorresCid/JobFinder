import { IsString, IsEnum, IsOptional, IsBoolean, IsUrl } from 'class-validator';
import { JobSourceType } from '@prisma/client';

export class CreateJobSourceDto {
  @IsString()
  name: string;

  @IsEnum(JobSourceType)
  type: JobSourceType;

  @IsOptional()
  @IsString()
  baseUrl?: string;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsOptional()
  config?: Record<string, any>;
}
