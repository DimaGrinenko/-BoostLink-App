import { Injectable, Logger, BadRequestException, ForbiddenException } from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';
import { PartnersService } from '../partners/partners.service';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly stripe: Stripe;
  private readonly sparksPerUsd: number;

  constructor(private readonly prisma: PrismaService, private readonly partners: PartnersService) {
    const key = process.env.STRIPE_SECRET_KEY ?? '';
    this.stripe = new Stripe(key || 'sk_test_dummy', { apiVersion: '2024-04-10' as any });
    this.sparksPerUsd = Number(process.env.SPARKS_PER_USD ?? 100);
  }

  async createTopupSession(userId: string, amountCents: number) {
    const partner = await this.prisma.partner.findUnique({ where: { userId } });
    if (!partner) throw new ForbiddenException({ code: 'NOT_A_PARTNER', message: 'Partner only' });
    if (amountCents < 500) throw new BadRequestException({ code: 'TOO_SMALL', message: 'Minimum $5' });

    const sparks = Math.floor((amountCents / 100) * this.sparksPerUsd);

    const session = await this.stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: `BoostLink Sparks Pack — ${sparks.toLocaleString()} Sparks` },
            unit_amount: amountCents,
          },
          quantity: 1,
        },
      ],
      metadata: { partnerId: partner.id, sparks: String(sparks) },
      success_url: 'https://boostlink.app/partner/topup/success?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: 'https://boostlink.app/partner/topup/cancel',
    });

    await this.prisma.partnerTopup.create({
      data: {
        partnerId: partner.id,
        amountCents,
        sparksIssued: BigInt(sparks),
        stripeId: session.id,
        status: 'pending',
      },
    });

    return { url: session.url, id: session.id, sparks };
  }

  async handleWebhook(rawBody: Buffer, signature: string) {
    const secret = process.env.STRIPE_WEBHOOK_SECRET ?? '';
    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(rawBody, signature, secret);
    } catch (e) {
      this.logger.warn(`bad stripe signature: ${(e as Error).message}`);
      throw new BadRequestException({ code: 'BAD_SIGNATURE', message: 'Invalid signature' });
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const partnerId = session.metadata?.partnerId;
      const sparks = Number(session.metadata?.sparks ?? 0);
      if (partnerId && sparks > 0) {
        await this.partners.creditSparks(partnerId, sparks, session.id);
        await this.prisma.partnerTopup.updateMany({
          where: { stripeId: session.id },
          data: { status: 'paid' },
        });
        this.logger.log(`Topup paid: partner=${partnerId} sparks=${sparks}`);
      }
    }
    return { received: true };
  }
}
