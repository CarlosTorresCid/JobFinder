import {
  IsString, IsOptional, IsEnum, IsInt, IsDateString, IsEmail,
} from 'class-validator';
import { JobOfferStatus } from '@prisma/client';

export class CreateApplicationDto {
  @IsOptional()
  @IsString()
  jobOfferId?: string;

  @IsString()
  company: string;

  @IsOptional()
  @IsString()
  jobTitle?: string;

  @IsOptional()
  @IsEnum(JobOfferStatus)
  status?: JobOfferStatus;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsDateString()
  nextActionDate?: string;

  @IsOptional()
  @IsString()
  contactName?: string;

  @IsOptional()
  @IsEmail()
  contactEmail?: string;

  @IsOptional()
  @IsInt()
  salary?: number;
}
