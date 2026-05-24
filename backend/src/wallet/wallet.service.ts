import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { TransactionType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface WalletSnapshot {
  balance: number;
  held: number;
  available: number;
}

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async getSnapshot(userId: string): Promise<WalletSnapshot> {
    const wallet = await this.prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) throw new NotFoundException({ code: 'NO_WALLET', message: 'Wallet not found' });
    const balance = Number(wallet.balance);
    const held = Number(wallet.held);
    return { balance, held, available: balance - held };
  }

  async history(userId: string, limit = 30) {
    const rows = await this.prisma.transaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: Math.min(limit, 100),
    });
    return rows.map((t) => ({
      id: t.id,
      type: t.type,
      amount: Number(t.amount),
      balanceAfter: Number(t.balanceAfter),
      refId: t.refId,
      description: t.description,
      createdAt: t.createdAt,
    }));
  }

  async hold(tx: Prisma.TransactionClient, userId: string, amount: number, refId: string) {
    if (amount <= 0) throw new BadRequestException({ code: 'BAD_AMOUNT', message: 'Amount must be positive' });

    const wallet = await tx.wallet.findUnique({ where: { userId } });
    if (!wallet) throw new NotFoundException({ code: 'NO_WALLET', message: 'Wallet missing' });

    const available = Number(wallet.balance) - Number(wallet.held);
    if (available < amount) {
      throw new BadRequestException({ code: 'INSUFFICIENT_FUNDS', message: 'Not enough Sparks' });
    }

    const updated = await tx.wallet.update({
      where: { userId, version: wallet.version },
      data: { held: { increment: amount }, version: { increment: 1 } },
    });

    await tx.transaction.create({
      data: {
        userId,
        type: TransactionType.HOLD,
        amount: BigInt(amount),
        balanceAfter: updated.balance,
        refId,
        description: 'Hold for submission',
      },
    });
    return updated;
  }

  async release(tx: Prisma.TransactionClient, userId: string, amount: number, refId: string, accept: boolean) {
    const wallet = await tx.wallet.findUnique({ where: { userId } });
    if (!wallet) throw new NotFoundException({ code: 'NO_WALLET', message: 'Wallet missing' });

    if (accept) {
      const updated = await tx.wallet.update({
        where: { userId, version: wallet.version },
        data: {
          held: { decrement: amount },
          balance: { increment: amount },
          version: { increment: 1 },
        },
      });
      await tx.transaction.create({
        data: {
          userId,
          type: TransactionType.EARN,
          amount: BigInt(amount),
          balanceAfter: updated.balance,
          refId,
          description: 'Quest accepted',
        },
      });
      return updated;
    } else {
      const updated = await tx.wallet.update({
        where: { userId, version: wallet.version },
        data: { held: { decrement: amount }, version: { increment: 1 } },
      });
      await tx.transaction.create({
        data: {
          userId,
          type: TransactionType.RELEASE,
          amount: BigInt(amount),
          balanceAfter: updated.balance,
          refId,
          description: 'Hold released (rejected/expired)',
        },
      });
      return updated;
    }
  }

  async spend(userId: string, amount: number, refId: string, description: string) {
    if (amount <= 0) throw new BadRequestException({ code: 'BAD_AMOUNT', message: 'Amount must be positive' });

    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) throw new NotFoundException({ code: 'NO_WALLET', message: 'Wallet missing' });
      const available = Number(wallet.balance) - Number(wallet.held);
      if (available < amount) {
        throw new BadRequestException({ code: 'INSUFFICIENT_FUNDS', message: 'Not enough Sparks' });
      }
      const updated = await tx.wallet.update({
        where: { userId, version: wallet.version },
        data: { balance: { decrement: amount }, version: { increment: 1 } },
      });
      await tx.transaction.create({
        data: {
          userId,
          type: TransactionType.SPEND,
          amount: BigInt(amount),
          balanceAfter: updated.balance,
          refId,
          description,
        },
      });
      return updated;
    });
  }

  async refund(userId: string, amount: number, refId: string) {
    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) throw new NotFoundException({ code: 'NO_WALLET', message: 'Wallet missing' });
      const updated = await tx.wallet.update({
        where: { userId, version: wallet.version },
        data: { balance: { increment: amount }, version: { increment: 1 } },
      });
      await tx.transaction.create({
        data: {
          userId,
          type: TransactionType.REFUND,
          amount: BigInt(amount),
          balanceAfter: updated.balance,
          refId,
          description: 'Refund',
        },
      });
      return updated;
    });
  }
}
