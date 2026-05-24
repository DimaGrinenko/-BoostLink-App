import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { QUEUE_PARTNER_TRUST, JOB_TRUST_PARTNER } from '../common/queues.constants';
import { PartnersService } from './partners.service';

@Processor(QUEUE_PARTNER_TRUST)
export class TrustProcessor {
  private readonly logger = new Logger(TrustProcessor.name);
  constructor(private readonly partners: PartnersService) {}

  @Process(JOB_TRUST_PARTNER)
  async run(job: Job<{ partnerId: string }>) {
    try {
      await this.partners.recalcTrust(job.data.partnerId);
    } catch (e) {
      this.logger.error(`trust recalc failed ${job.data.partnerId}`, (e as Error).stack);
    }
  }
}
