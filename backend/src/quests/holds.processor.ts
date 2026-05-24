import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { QUEUE_HOLDS, JOB_HOLD_EXPIRE } from '../common/queues.constants';
import { QuestsService } from './quests.service';

@Processor(QUEUE_HOLDS)
export class HoldsProcessor {
  private readonly logger = new Logger(HoldsProcessor.name);
  constructor(private readonly quests: QuestsService) {}

  @Process(JOB_HOLD_EXPIRE)
  async expire(job: Job<{ submissionId: string }>) {
    try {
      await this.quests.expireSubmission(job.data.submissionId);
    } catch (e) {
      this.logger.error(`hold expire failed ${job.data.submissionId}`, (e as Error).stack);
    }
  }
}
