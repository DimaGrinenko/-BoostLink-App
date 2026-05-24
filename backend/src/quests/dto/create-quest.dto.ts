import { IsArray, IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { Difficulty, QuestType, Tier } from '@prisma/client';

export class CreateQuestDto {
  @IsString()
  @MinLength(4)
  @MaxLength(120)
  title!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(2000)
  description!: string;

  @IsEnum(QuestType)
  type!: QuestType;

  @IsEnum(Difficulty)
  difficulty!: Difficulty;

  @IsInt()
  @Min(1)
  @Max(1_000_000)
  reward!: number;

  @IsInt()
  @Min(1)
  @Max(720)
  durationMin!: number;

  @IsOptional() @IsBoolean()
  premium?: boolean;

  @IsArray()
  @IsString({ each: true })
  tags: string[] = [];

  @IsOptional() @IsEnum(Tier)
  requiredTier?: Tier;

  @IsOptional() @IsString()
  proofRequired?: string;
}
