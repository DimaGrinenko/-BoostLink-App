import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { PartnersService } from './partners.service';
import { PartnersController } from './partners.controller';
import { TrustProcessor } from './trust.processor';
import { QUEUE_PARTNER_TRUST } from '../common/queues.constants';

@Module({
  imports: [BullModule.registerQueue({ name: QUEUE_PARTNER_TRUST })],
  providers: [PartnersService, TrustProcessor],
  controllers: [PartnersController],
  exports: [PartnersService],
})
export class PartnersModule {}
