import { Injectable, Logger } from '@nestjs/common';
import { Tier } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const TIER_THRESHOLDS: Array<{ tier: Tier; min: number }> = [
  { tier: Tier.AMBASSADOR, min: 850 },
  { tier: Tier.CONTRIBUTOR, min: 400 },
  { tier: Tier.EXPLORER, min: 0 },
];

@Injectable()
export class ImpactService {
  private readonly logger = new Logger(ImpactService.name);

  constructor(private readonly prisma: PrismaService) {}

  async recalcForUser(userId: string) {
    const stats = await this.prisma.submission.findMany({
      where: { userId, reviewedAt: { not: null } },
      orderBy: { reviewedAt: 'desc' },
      take: 200,
      select: { status: true, holdAmount: true, createdAt: true, reviewedAt: true },
    });

    let base = 100;
    if (stats.length === 0) {
      await this.applyScore(userId, base);
      return base;
    }

    const accepted = stats.filter((s) => s.status === 'ACCEPTED').length;
    const rejected = stats.filter((s) => s.status === 'REJECTED').length;
    const expired = stats.filter((s) => s.status === 'EXPIRED').length;
    const rate = accepted / stats.length;

    // активность за 30 дней — стрик
    const monthAgo = new Date(Date.now() - 30 * 24 * 3_600_000);
    const recent = stats.filter((s) => s.createdAt >= monthAgo).length;

    let score = base
      + Math.round(rate * 500)        // 0..500 за качество
      + Math.min(accepted, 50) * 5    // до +250 за объём
      - rejected * 15                 // штраф за отказы
      - expired * 8;                  // лёгкий штраф за брошенные

    score += Math.min(recent, 20) * 4; // до +80 за активность

    score = Math.max(0, Math.min(1000, score));
    await this.applyScore(userId, score);
    return score;
  }

  private async applyScore(userId: string, score: number) {
    const tier = TIER_THRESHOLDS.find((t) => score >= t.min)?.tier ?? Tier.EXPLORER;
    await this.prisma.user.update({
      where: { id: userId },
      data: { impactScore: score, tier },
    });
  }
}
