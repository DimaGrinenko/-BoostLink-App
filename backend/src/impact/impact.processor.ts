import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { Cron, CronExpression } from '@nestjs/schedule';
import { QUEUE_IMPACT, JOB_IMPACT_USER } from '../common/queues.constants';
import { ImpactService } from './impact.service';
import { PrismaService } from '../prisma/prisma.service';

@Processor(QUEUE_IMPACT)
export class ImpactProcessor {
  private readonly logger = new Logger(ImpactProcessor.name);
  constructor(private readonly impact: ImpactService, private readonly prisma: PrismaService) {}

  @Process(JOB_IMPACT_USER)
  async runUser(job: Job<{ userId: string }>) {
    try {
      const score = await this.impact.recalcForUser(job.data.userId);
      this.logger.debug(`impact for ${job.data.userId} = ${score}`);
    } catch (e) {
      this.logger.error(`impact recalc failed for ${job.data.userId}`, (e as Error).stack);
    }
  }

  // Раз в 6 часов прогоняем активных юзеров
  @Cron(CronExpression.EVERY_6_HOURS)
  async sweep() {
    const cutoff = new Date(Date.now() - 30 * 24 * 3_600_000);
    const users = await this.prisma.user.findMany({
      where: { lastActiveAt: { gte: cutoff } },
      select: { id: true },
      take: 1000,
    });
    this.logger.log(`Impact sweep: ${users.length} users`);
    for (const u of users) {
      try {
        await this.impact.recalcForUser(u.id);
      } catch (e) {
        this.logger.warn(`sweep failed for ${u.id}: ${(e as Error).message}`);
      }
    }
  }
}
