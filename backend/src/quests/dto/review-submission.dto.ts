import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum ReviewVerdict {
  ACCEPT = 'ACCEPT',
  REJECT = 'REJECT',
}

export class ReviewSubmissionDto {
  @IsEnum(ReviewVerdict)
  verdict!: ReviewVerdict;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class SubmitProofDto {
  @IsOptional() @IsString() @MaxLength(2000)
  proofText?: string;

  @IsOptional()
  proofUrls?: string[];
}

export class FilterQuestsDto {
  @IsOptional() @IsString()
  type?: string;

  @IsOptional() @IsString()
  tag?: string;

  @IsOptional() @IsString()
  premium?: string;

  @IsOptional() @IsString()
  maxMin?: string;
}
