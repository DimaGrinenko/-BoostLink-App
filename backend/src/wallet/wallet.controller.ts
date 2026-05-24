import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { WalletService } from './wallet.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('wallet')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('wallet')
export class WalletController {
  constructor(private readonly wallet: WalletService) {}

  @Get('me')
  me(@CurrentUser('sub') userId: string) {
    return this.wallet.getSnapshot(userId);
  }

  @Get('history')
  history(@CurrentUser('sub') userId: string, @Query('limit') limit?: string) {
    const n = limit ? Math.max(1, Math.min(100, Number(limit))) : 30;
    return this.wallet.history(userId, n);
  }
}
