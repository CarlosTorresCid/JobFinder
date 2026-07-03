import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bullmq';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProfilesModule } from './profiles/profiles.module';
import { JobOffersModule } from './job-offers/job-offers.module';
import { JobSourcesModule } from './job-sources/job-sources.module';
import { SearchPreferencesModule } from './search-preferences/search-preferences.module';
import { ApplicationsModule } from './applications/applications.module';
import { ScoringModule } from './scoring/scoring.module';
import { IngestionModule } from './ingestion/ingestion.module';
import { NotificationsModule } from './notifications/notifications.module';
import { WorkersModule } from './workers/workers.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 60 }]),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
        },
      }),
      inject: [ConfigService],
    }),
    PrismaModule,
    AuthModule,
    ProfilesModule,
    JobOffersModule,
    JobSourcesModule,
    SearchPreferencesModule,
    ApplicationsModule,
    ScoringModule,
    IngestionModule,
    NotificationsModule,
    WorkersModule,
  ],
})
export class AppModule {}
