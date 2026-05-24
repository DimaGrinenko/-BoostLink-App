import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Tier } from '@prisma/client';

const TIER_PROGRESS: Record<Tier, { next: Tier | null; from: number; to: number }> = {
  EXPLORER: { next: Tier.CONTRIBUTOR, from: 0, to: 400 },
  CONTRIBUTOR: { next: Tier.AMBASSADOR, from: 400, to: 850 },
  AMBASSADOR: { next: null, from: 850, to: 1000 },
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { wallet: true, partner: { select: { id: true, brandName: true, trustScore: true } } },
    });
    if (!user) throw new NotFoundException({ code: 'USER_NOT_FOUND', message: 'User not found' });

    const acceptedCount = await this.prisma.submission.count({ where: { userId, status: 'ACCEPTED' } });
    const totalReviewed = await this.prisma.submission.count({
      where: { userId, reviewedAt: { not: null } },
    });
    const acceptanceRate = totalReviewed > 0 ? Math.round((acceptedCount / totalReviewed) * 100) : 100;

    const tier = TIER_PROGRESS[user.tier];
    const range = tier.to - tier.from;
    const progress = range > 0 ? Math.max(0, Math.min(1, (user.impactScore - tier.from) / range)) : 1;

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      handle: user.handle,
      avatarUrl: user.avatarUrl,
      role: user.role,
      tier: user.tier,
      impactScore: user.impactScore,
      streakDays: user.streakDays,
      sparksBalance: Number(user.wallet?.balance ?? 0n),
      sparksHeld: Number(user.wallet?.held ?? 0n),
      questsDone: acceptedCount,
      acceptanceRate,
      nextTier: tier.next,
      nextTierProgress: progress,
      partner: user.partner,
    };
  }

  async leaderboard(limit = 20) {
    const top = await this.prisma.user.findMany({
      orderBy: { impactScore: 'desc' },
      take: Math.min(limit, 100),
      select: { id: true, handle: true, name: true, impactScore: true, tier: true, avatarUrl: true },
    });
    return top;
  }
}
