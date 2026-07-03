import { IsEnum, IsString, IsOptional, IsBoolean } from 'class-validator';
import { NotificationChannelType } from '@prisma/client';

export class CreateChannelDto {
  @IsEnum(NotificationChannelType)
  type: NotificationChannelType;

  @IsString()
  destination: string;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsOptional()
  config?: Record<string, any>;
}
