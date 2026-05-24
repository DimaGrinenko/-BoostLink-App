import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { Prisma, TransactionType } from '@prisma/client';
import { nanoid } from 'nanoid';
import { PrismaService } from '../prisma/prisma.service';
import { CreateItemDto } from './dto/purchase.dto';
import { NotificationsGateway } from '../notifications/notifications.gateway';

@Injectable()
export class MarketplaceService {
  constructor(private readonly prisma: PrismaService, private readonly notify: NotificationsGateway) {}

  async list(category?: string) {
    const where: Prisma.MarketItemWhereInput = { active: true };
    if (category && category !== 'all') where.category = category;
    return this.prisma.marketItem.findMany({
      where,
      orderBy: [{ hot: 'desc' }, { createdAt: 'desc' }],
      include: { partner: { select: { brandName: true, brandColor: true } } },
      take: 60,
    });
  }

  async getById(id: string) {
    const item = await this.prisma.marketItem.findUnique({ where: { id } });
    if (!item || !item.active) throw new NotFoundException({ code: 'ITEM_NOT_FOUND', message: 'Item not found' });
    return item;
  }

  async createItem(userId: string, dto: CreateItemDto) {
    const partner = await this.prisma.partner.findUnique({ where: { userId } });
    if (!partner) throw new ForbiddenException({ code: 'NOT_A_PARTNER', message: 'Partner only' });
    return this.prisma.marketItem.create({
      data: {
        partnerId: partner.id,
        title: dto.title,
        description: dto.description,
        priceSparks: dto.priceSparks,
        originalPrice: dto.originalPrice,
        category: dto.category,
        emoji: dto.emoji,
        imageUrl: dto.imageUrl,
        hot: dto.hot ?? false,
        stock: dto.stock ?? -1,
      },
    });
  }

  async purchase(userId: string, itemId: string) {
    return this.prisma.$transaction(async (tx) => {
      const item = await tx.marketItem.findUnique({ where: { id: itemId } });
      if (!item || !item.active) throw new NotFoundException({ code: 'ITEM_NOT_FOUND', message: 'Item not found' });
      if (item.stock === 0) throw new BadRequestException({ code: 'OUT_OF_STOCK', message: 'Out of stock' });

      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) throw new NotFoundException({ code: 'NO_WALLET', message: 'Wallet missing' });
      const available = Number(wallet.balance) - Number(wallet.held);
      if (available < item.priceSparks) {
        throw new BadRequestException({ code: 'INSUFFICIENT_FUNDS', message: 'Not enough Sparks' });
      }

      const newBalance = wallet.balance - BigInt(item.priceSparks);
      await tx.wallet.update({
        where: { userId, version: wallet.version },
        data: { balance: newBalance, version: { increment: 1 } },
      });

      if (item.stock > 0) {
        await tx.marketItem.update({ where: { id: itemId }, data: { stock: { decrement: 1 } } });
      }

      const purchase = await tx.marketPurchase.create({
        data: {
          userId,
          itemId,
          priceSparks: item.priceSparks,
          qrCode: `BL-${nanoid(10).toUpperCase()}`,
        },
      });

      await tx.transaction.create({
        data: {
          userId,
          type: TransactionType.PURCHASE,
          amount: BigInt(item.priceSparks),
          balanceAfter: newBalance,
          refId: purchase.id,
          description: `Bought: ${item.title}`,
        },
      });

      // партнёру возвращается часть эмиссии (sparks возвращаются партнёру для рециркуляции)
      await tx.partner.update({
        where: { id: item.partnerId },
        data: { sparksBalance: { increment: item.priceSparks } },
      });

      return purchase;
    }).then((purchase) => {
      this.notify.emitToUser(userId, 'purchase.created', { purchaseId: purchase.id, qrCode: purchase.qrCode });
      return purchase;
    });
  }

  async myPurchases(userId: string) {
    return this.prisma.marketPurchase.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { item: { select: { title: true, emoji: true, partner: { select: { brandName: true } } } } },
      take: 50,
    });
  }

  async redeem(partnerUserId: string, qrCode: string) {
    const partner = await this.prisma.partner.findUnique({ where: { userId: partnerUserId } });
    if (!partner) throw new ForbiddenException({ code: 'NOT_A_PARTNER', message: 'Partner only' });

    const purchase = await this.prisma.marketPurchase.findUnique({
      where: { qrCode },
      include: { item: true, user: { select: { id: true, handle: true } } },
    });
    if (!purchase) throw new NotFoundException({ code: 'BAD_QR', message: 'QR not found' });
    if (purchase.item.partnerId !== partner.id) {
      throw new ForbiddenException({ code: 'WRONG_PARTNER', message: 'This QR belongs to another partner' });
    }
    if (purchase.redeemed) throw new BadRequestException({ code: 'ALREADY_REDEEMED', message: 'Already redeemed' });

    const updated = await this.prisma.marketPurchase.update({
      where: { id: purchase.id },
      data: { redeemed: true, redeemedAt: new Date() },
    });
    this.notify.emitToUser(purchase.user.id, 'purchase.redeemed', { purchaseId: purchase.id });
    return updated;
  }
}
