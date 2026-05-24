import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PartnersService } from './partners.service';
import { BecomePartnerDto } from './dto/partner.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('partners')
@Controller('partners')
export class PartnersController {
  constructor(private readonly partners: PartnersService) {}

  @Get()
  list() {
    return this.partners.list();
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post('become')
  become(@CurrentUser('sub') userId: string, @Body() dto: BecomePartnerDto) {
    return this.partners.become(userId, dto);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  me(@CurrentUser('sub') userId: string) {
    return this.partners.me(userId);
  }
}
