import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import axios from 'axios';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationChannelType, NotificationStatus } from '@prisma/client';

export interface NotificationPayload {
  userId: string;
  subject: string;
  text: string;
  html?: string;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private transporter: nodemailer.Transporter;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT', 587),
      secure: false,
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASS'),
      },
    });
  }

  async sendToUser(userId: string, payload: Omit<NotificationPayload, 'userId'>) {
    const channels = await this.prisma.notificationChannel.findMany({
      where: { userId, enabled: true },
    });

    for (const channel of channels) {
      await this.sendViaChannel(userId, channel.id, channel.type, channel.destination, payload);
    }
  }

  private async sendViaChannel(
    userId: string,
    channelId: string,
    type: NotificationChannelType,
    destination: string,
    payload: Omit<NotificationPayload, 'userId'>,
  ) {
    let status: NotificationStatus = NotificationStatus.PENDING;
    let errorMsg: string | null = null;

    try {
      if (type === NotificationChannelType.EMAIL) {
        await this.sendEmail(destination, payload.subject, payload.text, payload.html);
      } else if (type === NotificationChannelType.DISCORD) {
        await this.sendDiscord(destination, payload.text);
      } else if (type === NotificationChannelType.TELEGRAM) {
        await this.sendTelegram(destination, payload.text);
      }
      status = NotificationStatus.SENT;
    } catch (e) {
      errorMsg = String(e);
      status = NotificationStatus.FAILED;
      this.logger.error(`Failed to send ${type} notification to user ${userId}: ${e}`);
    }

    await this.prisma.notificationLog.create({
      data: {
        userId,
        channelId,
        channel: type,
        subject: payload.subject,
        content: payload.text,
        status,
        errorMsg,
      },
    });
  }

  private async sendEmail(to: string, subject: string, text: string, html?: string) {
    await this.transporter.sendMail({
      from: this.configService.get('SMTP_FROM', 'JobFinder <noreply@jobfinder.app>'),
      to,
      subject,
      text,
      html,
    });
  }

  private async sendDiscord(webhookUrl: string, message: string) {
    await axios.post(webhookUrl, { content: message });
  }

  private async sendTelegram(chatId: string, message: string) {
    const token = this.configService.get('TELEGRAM_BOT_TOKEN');
    await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
      chat_id: chatId,
      text: message,
      parse_mode: 'Markdown',
    });
  }

  async buildDailyDigest(userId: string): Promise<string> {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const newOffers = await this.prisma.userJobOffer.findMany({
      where: {
        userId,
        status: 'NEW',
        createdAt: { gte: yesterday },
      },
      orderBy: { score: 'desc' },
      take: 10,
      include: { jobOffer: { include: { source: true } } },
    });

    if (newOffers.length === 0) {
      return 'Hoy no se han encontrado ofertas nuevas para tu perfil.';
    }

    const lines = [
      `📋 *JobFinder — Resumen diario*`,
      ``,
      `Se han encontrado *${newOffers.length}* ofertas nuevas. Las mejores para ti:`,
      ``,
    ];

    newOffers.slice(0, 5).forEach((uo, i) => {
      const o = uo.jobOffer;
      lines.push(`*${i + 1}. ${o.title}* — ${o.company}`);
      lines.push(`   📍 ${o.location ?? 'No especificada'} | ${o.mode ?? ''}`);
      lines.push(`   ⭐ Puntuación: ${uo.score}/100`);
      lines.push(`   🔗 ${o.url}`);
      lines.push(``);
    });

    return lines.join('\n');
  }
}
