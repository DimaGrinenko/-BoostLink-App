import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { QuestsService } from './quests.service';
import { CreateQuestDto } from './dto/create-quest.dto';
import { FilterQuestsDto, ReviewSubmissionDto, SubmitProofDto } from './dto/review-submission.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('quests')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('quests')
export class QuestsController {
  constructor(private readonly quests: QuestsService) {}

  @Get()
  list(@Query() filter: FilterQuestsDto) {
    return this.quests.list(filter);
  }

  @Get('my')
  mySubmissions(@CurrentUser('sub') userId: string) {
    return this.quests.listSubmissionsForUser(userId);
  }

  @Get('partner/pending')
  @Roles(UserRole.PARTNER)
  pending(@CurrentUser('sub') userId: string) {
    return this.quests.listPendingForPartner(userId);
  }

  @Get(':id')
  one(@Param('id') id: string) {
    return this.quests.getById(id);
  }

  @Post()
  @Roles(UserRole.PARTNER)
  create(@CurrentUser('sub') userId: string, @Body() dto: CreateQuestDto) {
    return this.quests.create(userId, dto);
  }

  @Post(':id/accept')
  accept(@CurrentUser('sub') userId: string, @Param('id') questId: string) {
    return this.quests.accept(userId, questId);
  }

  @Post('submissions/:id/proof')
  submitProof(
    @CurrentUser('sub') userId: string,
    @Param('id') submissionId: string,
    @Body() dto: SubmitProofDto,
  ) {
    return this.quests.submitProof(userId, submissionId, dto);
  }

  @Patch('submissions/:id/review')
  @Roles(UserRole.PARTNER)
  review(
    @CurrentUser('sub') userId: string,
    @Param('id') submissionId: string,
    @Body() dto: ReviewSubmissionDto,
  ) {
    return this.quests.review(userId, submissionId, dto);
  }
}
