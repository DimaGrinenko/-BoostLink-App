import { Injectable, NotFoundException, ForbiddenException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bullmq';
import { Prisma, QuestStatus, SubmissionStatus, Tier, TransactionType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';
import { CreateQuestDto } from './dto/create-quest.dto';
import { ReviewSubmissionDto, ReviewVerdict, SubmitProofDto, FilterQuestsDto } from './dto/review-submission.dto';
import { QUEUE_HOLDS, QUEUE_IMPACT, QUEUE_PARTNER_TRUST, JOB_HOLD_EXPIRE, JOB_IMPACT_USER, JOB_TRUST_PARTNER } from '../common/queues.constants';
import { NotificationsGateway } from '../notifications/notifications.gateway';

const TIER_ORDER: Record<Tier, number> = { EXPLORER: 0, CONTRIBUTOR: 1, AMBASSADOR: 2 };

@Injectable()
export class QuestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly wallet: WalletService,
    private readonly notify: NotificationsGateway,
    @InjectQueue(QUEUE_HOLDS) private readonly holdsQueue: Queue,
    @InjectQueue(QUEUE_IMPACT) private readonly impactQueue: Queue,
    @InjectQueue(QUEUE_PARTNER_TRUST) private readonly trustQueue: Queue,
  ) {}

  async list(filter: FilterQuestsDto) {
    const where: Prisma.QuestWhereInput = { status: QuestStatus.ACTIVE };
    if (filter.type) where.type = filter.type as any;
    if (filter.premium === 'true') where.premium = true;
    if (filter.tag) where.tags = { has: filter.tag };
    if (filter.maxMin) where.durationMin = { lte: Number(filter.maxMin) };

    const quests = await this.prisma.quest.findMany({
      where,
      orderBy: [{ premium: 'desc' }, { createdAt: 'desc' }],
      include: {
        partner: { select: { brandName: true, brandColor: true, brandInitial: true, trustScore: true } },
      },
      take: 50,
    });
    return quests;
  }

  async getById(id: string) {
    const quest = await this.prisma.quest.findUnique({
      where: { id },
      include: {
        partner: { select: { brandName: true, brandColor: true, brandInitial: true, trustScore: true } },
      },
    });
    if (!quest) throw new NotFoundException({ code: 'QUEST_NOT_FOUND', message: 'Quest not found' });
    return quest;
  }

  async create(userId: string, dto: CreateQuestDto) {
    const partner = await this.prisma.partner.findUnique({ where: { userId } });
    if (!partner) throw new ForbiddenException({ code: 'NOT_A_PARTNER', message: 'Only partners can create quests' });

    // эмиссия sparks: партнёр резервирует пул под выплаты
    const reserve = BigInt(dto.reward) * BigInt(100);
    if (partner.sparksBalance < reserve) {
      throw new BadRequestException({
        code: 'INSUFFICIENT_PARTNER_BALANCE',
        message: 'Top up partner balance first',
      });
    }

    return this.prisma.quest.create({
      data: {
        partnerId: partner.id,
        title: dto.title,
        description: dto.description,
        type: dto.type,
        difficulty: dto.difficulty,
        reward: dto.reward,
        durationMin: dto.durationMin,
        premium: dto.premium ?? false,
        tags: dto.tags,
        requiredTier: dto.requiredTier ?? Tier.EXPLORER,
        proofRequired: dto.proofRequired,
      },
    });
  }

  async accept(userId: string, questId: string) {
    const quest = await this.prisma.quest.findUnique({ where: { id: questId } });
    if (!quest || quest.status !== QuestStatus.ACTIVE) {
      throw new NotFoundException({ code: 'QUEST_NOT_ACTIVE', message: 'Quest not active' });
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { tier: true } });
    if (!user) throw new NotFoundException({ code: 'USER_NOT_FOUND', message: 'User not found' });
    if (TIER_ORDER[user.tier] < TIER_ORDER[quest.requiredTier]) {
      throw new ForbiddenException({ code: 'TIER_LOW', message: `Requires ${quest.requiredTier}` });
    }

    const existing = await this.prisma.submission.findUnique({
      where: { questId_userId: { questId, userId } },
    });
    if (existing) {
      throw new ConflictException({ code: 'ALREADY_ACCEPTED', message: 'Quest already accepted' });
    }

    const holdTtlH = Number(process.env.HOLD_TTL_HOURS ?? 72);
    const expiresAt = new Date(Date.now() + holdTtlH * 3_600_000);

    const submission = await this.prisma.$transaction(async (tx) => {
      const created = await tx.submission.create({
        data: {
          questId,
          userId,
          holdAmount: quest.reward,
          expiresAt,
        },
      });
      // партнёр блокирует свою эмиссию под этого юзера
      await tx.partner.update({
        where: { id: quest.partnerId },
        data: { sparksBalance: { decrement: quest.reward } },
      });
      // юзеру создаём hold-запись в его кошельке (мы не списываем баланс — это hold от партнёра)
      // Но в Transaction-логе фиксируем намерение
      await tx.transaction.create({
        data: {
          userId,
          type: TransactionType.HOLD,
          amount: BigInt(quest.reward),
          balanceAfter: (await tx.wallet.findUnique({ where: { userId } }))!.balance,
          refId: created.id,
          description: `Hold for quest ${quest.title}`,
        },
      });
      await tx.quest.update({
        where: { id: questId },
        data: { participantCount: { increment: 1 } },
      });
      return created;
    });

    // запланировать авто-истечение
    await this.holdsQueue.add(
      JOB_HOLD_EXPIRE,
      { submissionId: submission.id },
      { delay: holdTtlH * 3_600_000, jobId: `hold:${submission.id}`, removeOnComplete: true, removeOnFail: true },
    );

    this.notify.emitToUser(userId, 'submission.created', { submissionId: submission.id, questId, reward: quest.reward });
    return submission;
  }

  async submitProof(userId: string, submissionId: string, dto: SubmitProofDto) {
    const submission = await this.prisma.submission.findUnique({
      where: { id: submissionId },
      include: { quest: true },
    });
    if (!submission) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Submission not found' });
    if (submission.userId !== userId) throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Not your submission' });
    if (submission.status !== SubmissionStatus.PENDING) {
      throw new BadRequestException({ code: 'BAD_STATE', message: 'Submission is not pending' });
    }

    const updated = await this.prisma.submission.update({
      where: { id: submissionId },
      data: {
        proofText: dto.proofText,
        proofUrls: dto.proofUrls ?? [],
      },
    });

    // уведомить партнёра
    const partner = await this.prisma.partner.findUnique({ where: { id: submission.quest.partnerId } });
    if (partner) {
      this.notify.emitToUser(partner.userId, 'submission.proof_ready', {
        submissionId,
        questId: submission.questId,
      });
    }
    return updated;
  }

  async listSubmissionsForUser(userId: string) {
    return this.prisma.submission.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { quest: { select: { title: true, partner: { select: { brandName: true } } } } },
      take: 50,
    });
  }

  async listPendingForPartner(userId: string) {
    const partner = await this.prisma.partner.findUnique({ where: { userId } });
    if (!partner) throw new ForbiddenException({ code: 'NOT_A_PARTNER', message: 'Partner only' });
    return this.prisma.submission.findMany({
      where: { quest: { partnerId: partner.id }, status: SubmissionStatus.PENDING },
      orderBy: { createdAt: 'asc' },
      include: { user: { select: { id: true, handle: true, name: true, impactScore: true } }, quest: true },
      take: 50,
    });
  }

  async review(partnerUserId: string, submissionId: string, dto: ReviewSubmissionDto) {
    const submission = await this.prisma.submission.findUnique({
      where: { id: submissionId },
      include: { quest: { include: { partner: true } } },
    });
    if (!submission) throw new NotFoundException({ code: 'NOT_FOUND', message: 'Submission not found' });
    if (submission.quest.partner.userId !== partnerUserId) {
      throw new ForbiddenException({ code: 'FORBIDDEN', message: 'Not your quest' });
    }
    if (submission.status !== SubmissionStatus.PENDING) {
      throw new BadRequestException({ code: 'BAD_STATE', message: 'Already reviewed' });
    }

    const accept = dto.verdict === ReviewVerdict.ACCEPT;

    await this.prisma.$transaction(async (tx) => {
      if (accept) {
        // выдаём баланс пользователю
        const wallet = await tx.wallet.findUnique({ where: { userId: submission.userId } });
        if (!wallet) throw new NotFoundException({ code: 'NO_WALLET', message: 'Wallet missing' });
        const newBalance = wallet.balance + BigInt(submission.holdAmount);
        await tx.wallet.update({
          where: { userId: submission.userId, version: wallet.version },
          data: { balance: newBalance, version: { increment: 1 } },
        });
        await tx.transaction.create({
          data: {
            userId: submission.userId,
            type: TransactionType.EARN,
            amount: BigInt(submission.holdAmount),
            balanceAfter: newBalance,
            refId: submission.id,
            description: `Reward: ${submission.quest.title}`,
          },
        });
      } else {
        // вернуть партнёру эмиссию
        await tx.partner.update({
          where: { id: submission.quest.partnerId },
          data: { sparksBalance: { increment: submission.holdAmount } },
        });
        const wallet = await tx.wallet.findUnique({ where: { userId: submission.userId } });
        if (wallet) {
          await tx.transaction.create({
            data: {
              userId: submission.userId,
              type: TransactionType.RELEASE,
              amount: BigInt(submission.holdAmount),
              balanceAfter: wallet.balance,
              refId: submission.id,
              description: `Rejected: ${dto.reason ?? 'no reason'}`,
            },
          });
        }
      }

      await tx.submission.update({
        where: { id: submissionId },
        data: {
          status: accept ? SubmissionStatus.ACCEPTED : SubmissionStatus.REJECTED,
          rejectionReason: accept ? null : dto.reason ?? null,
          reviewedAt: new Date(),
        },
      });
    });

    // снять отложенное истечение
    await this.holdsQueue.remove(`hold:${submissionId}`).catch(() => {});

    // пересчитать Impact для пользователя и Trust для партнёра
    await this.impactQueue.add(JOB_IMPACT_USER, { userId: submission.userId }, { removeOnComplete: true });
    await this.trustQueue.add(JOB_TRUST_PARTNER, { partnerId: submission.quest.partnerId }, { removeOnComplete: true });

    this.notify.emitToUser(submission.userId, accept ? 'submission.accepted' : 'submission.rejected', {
      submissionId,
      reward: accept ? submission.holdAmount : 0,
      reason: accept ? null : dto.reason ?? null,
    });

    return { ok: true };
  }

  async expireSubmission(submissionId: string) {
    const submission = await this.prisma.submission.findUnique({ where: { id: submissionId }, include: { quest: true } });
    if (!submission || submission.status !== SubmissionStatus.PENDING) return;

    await this.prisma.$transaction(async (tx) => {
      await tx.submission.update({
        where: { id: submissionId },
        data: { status: SubmissionStatus.EXPIRED, reviewedAt: new Date() },
      });
      await tx.partner.update({
        where: { id: submission.quest.partnerId },
        data: { sparksBalance: { increment: submission.holdAmount } },
      });
    });

    this.notify.emitToUser(submission.userId, 'submission.expired', { submissionId });
  }
}
