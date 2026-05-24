import { IsBoolean, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreateItemDto {
  @IsString() @MinLength(2) @MaxLength(120)
  title!: string;

  @IsOptional() @IsString() @MaxLength(800)
  description?: string;

  @IsInt() @Min(1)
  priceSparks!: number;

  @IsString() @MaxLength(40)
  originalPrice!: string;

  @IsString() @MaxLength(40)
  category!: string;

  @IsOptional() @IsString()
  emoji?: string;

  @IsOptional() @IsString()
  imageUrl?: string;

  @IsOptional() @IsBoolean()
  hot?: boolean;

  @IsOptional() @IsInt()
  stock?: number;
}

export class RedeemDto {
  @IsString()
  qrCode!: string;
}
