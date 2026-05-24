import { IsEmail, IsString, MinLength, Matches, IsOptional } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsString()
  @MinLength(2)
  name!: string;

  @IsString()
  @Matches(/^[a-zA-Z0-9_.-]{3,32}$/, { message: 'handle must be 3-32 chars, [a-zA-Z0-9_.-]' })
  handle!: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
