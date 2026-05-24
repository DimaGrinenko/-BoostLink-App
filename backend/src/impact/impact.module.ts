import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ImpactService } from './impact.service';
import { ImpactProcessor } from './impact.processor';
import { QUEUE_IMPACT } from '../common/queues.constants';

@Module({
  imports: [BullModule.registerQueue({ name: QUEUE_IMPACT })],
  providers: [ImpactService, ImpactProcessor],
  exports: [ImpactService],
})
export class ImpactModule {}
