import { Body, Controller, Headers, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { PaymentsService } from './payments.service';
import { TopupDto } from '../partners/dto/partner.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post('topup')
  topup(@CurrentUser('sub') userId: string, @Body() dto: TopupDto) {
    return this.payments.createTopupSession(userId, dto.amountCents);
  }

  @Post('webhook/stripe')
  async webhook(@Req() req: Request, @Headers('stripe-signature') sig: string) {
    return this.payments.handleWebhook((req as any).rawBody ?? Buffer.from(JSON.stringify(req.body)), sig);
  }
}
