import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { MarketplaceService } from './marketplace.service';
import { CreateItemDto, RedeemDto } from './dto/purchase.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('marketplace')
@Controller('marketplace')
export class MarketplaceController {
  constructor(private readonly market: MarketplaceService) {}

  @Get('items')
  list(@Query('category') category?: string) {
    return this.market.list(category);
  }

  @Get('items/:id')
  one(@Param('id') id: string) {
    return this.market.getById(id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.PARTNER)
  @Post('items')
  create(@CurrentUser('sub') userId: string, @Body() dto: CreateItemDto) {
    return this.market.createItem(userId, dto);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post('items/:id/buy')
  buy(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.market.purchase(userId, id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get('purchases/my')
  my(@CurrentUser('sub') userId: string) {
    return this.market.myPurchases(userId);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.PARTNER)
  @Post('redeem')
  redeem(@CurrentUser('sub') userId: string, @Body() dto: RedeemDto) {
    return this.market.redeem(userId, dto.qrCode);
  }
}
