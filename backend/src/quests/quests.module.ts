import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { QuestsService } from './quests.service';
import { QuestsController } from './quests.controller';
import { HoldsProcessor } from './holds.processor';
import { WalletModule } from '../wallet/wallet.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { QUEUE_HOLDS, QUEUE_IMPACT, QUEUE_PARTNER_TRUST } from '../common/queues.constants';

@Module({
  imports: [
    WalletModule,
    NotificationsModule,
    BullModule.registerQueue(
      { name: QUEUE_HOLDS },
      { name: QUEUE_IMPACT },
      { name: QUEUE_PARTNER_TRUST },
    ),
  ],
  providers: [QuestsService, HoldsProcessor],
  controllers: [QuestsController],
  exports: [QuestsService],
})
export class QuestsModule {}
