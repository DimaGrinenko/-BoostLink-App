import { IsHexColor, IsInt, IsOptional, IsString, Length, Max, MaxLength, Min, MinLength } from 'class-validator';

export class BecomePartnerDto {
  @IsString() @MinLength(2) @MaxLength(60)
  brandName!: string;

  @IsString() @Length(1, 2)
  brandInitial!: string;

  @IsOptional() @IsHexColor()
  brandColor?: string;

  @IsOptional() @IsString() @MaxLength(500)
  description?: string;
}

export class TopupDto {
  @IsInt() @Min(500) @Max(1_000_000_00)
  amountCents!: number;
}
