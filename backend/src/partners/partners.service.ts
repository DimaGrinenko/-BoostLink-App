import { Injectable, ConflictException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BecomePartnerDto } from './dto/partner.dto';

@Injectable()
export class PartnersService {
  constructor(private readonly prisma: PrismaService) {}

  async become(userId: string, dto: BecomePartnerDto) {
    const exists = await this.prisma.partner.findUnique({ where: { userId } });
    if (exists) throw new ConflictException({ code: 'ALREADY_PARTNER', message: 'Already a partner' });

    const partner = await this.prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: userId }, data: { role: UserRole.PARTNER } });
      return tx.partner.create({
        data: {
          userId,
          brandName: dto.brandName,
          brandInitial: dto.brandInitial.toUpperCase(),
          brandColor: dto.brandColor ?? '#7B2BFF',
          description: dto.description,
        },
      });
    });
    return partner;
  }

  async me(userId: string) {
    const partner = await this.prisma.partner.findUnique({
      where: { userId },
      include: { quests: { take: 5, orderBy: { createdAt: 'desc' } }, items: { take: 5 } },
    });
    if (!partner) throw new NotFoundException({ code: 'NOT_A_PARTNER', message: 'Not a partner' });
    return {
      ...partner,
      sparksBalance: Number(partner.sparksBalance),
    };
  }

  async list() {
    const partners = await this.prisma.partner.findMany({
      orderBy: { trustScore: 'desc' },
      take: 50,
    });
    return partners.map((p) => ({ ...p, sparksBalance: Number(p.sparksBalance) }));
  }

  async recalcTrust(partnerId: string) {
    // Trust = функция (скорость review, доля accept, число активных квестов)
    const partner = await this.prisma.partner.findUnique({ where: { id: partnerId } });
    if (!partner) return;

    const reviewed = await this.prisma.submission.findMany({
      where: { quest: { partnerId }, reviewedAt: { not: null } },
      orderBy: { reviewedAt: 'desc' },
      take: 200,
      select: { status: true, createdAt: true, reviewedAt: true },
    });

    if (reviewed.length === 0) return;

    let acceptCount = 0;
    let avgReviewMs = 0;
    for (const r of reviewed) {
      if (r.status === 'ACCEPTED') acceptCount += 1;
      if (r.reviewedAt) avgReviewMs += r.reviewedAt.getTime() - r.createdAt.getTime();
    }
    avgReviewMs /= reviewed.length;

    const acceptRate = acceptCount / reviewed.length; // 0..1
    const hours = avgReviewMs / 3_600_000;
    const speedScore = Math.max(0, 1 - hours / 48); // быстрее 48ч = бонус

    const trust = Math.round(40 + acceptRate * 40 + speedScore * 20); // 40..100

    await this.prisma.partner.update({
      where: { id: partnerId },
      data: { trustScore: Math.min(100, Math.max(0, trust)) },
    });
  }

  async creditSparks(partnerId: string, amount: number, stripeId?: string) {
    return this.prisma.$transaction(async (tx) => {
      const partner = await tx.partner.update({
        where: { id: partnerId },
        data: { sparksBalance: { increment: amount } },
      });
      await tx.partnerTopup.create({
        data: {
          partnerId,
          amountCents: Math.round(amount / Number(process.env.SPARKS_PER_USD ?? 100) * 100),
          sparksIssued: BigInt(amount),
          stripeId,
          status: 'paid',
        },
      });
      return partner;
    });
  }

  async assertOwnsQuest(partnerUserId: string, questId: string) {
    const quest = await this.prisma.quest.findUnique({ where: { id: questId }, include: { partner: true } });
    if (!quest) throw new NotFoundException({ code: 'QUEST_NOT_FOUND', message: 'Not found' });
    if (quest.partner.userId !== partnerUserId) {
      throw new ForbiddenException({ code: 'NOT_YOUR_QUEST', message: 'Not your quest' });
    }
    return quest;
  }
}
