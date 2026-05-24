import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

const REFRESH_BYTES = 48;

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function parseDurationMs(value: string): number {
  const m = /^(\d+)\s*([smhd])$/.exec(value.trim());
  if (!m) return 15 * 60 * 1000;
  const n = Number(m[1]);
  const unit = m[2];
  return n * (unit === 's' ? 1000 : unit === 'm' ? 60_000 : unit === 'h' ? 3_600_000 : 86_400_000);
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email: dto.email.toLowerCase() }, { handle: dto.handle }] },
    });
    if (existing) {
      throw new ConflictException({ code: 'USER_EXISTS', message: 'Email or handle already used' });
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        passwordHash,
        name: dto.name,
        handle: dto.handle,
        avatarUrl: dto.avatarUrl,
        wallet: { create: { balance: 0, held: 0 } },
      },
      include: { wallet: true },
    });

    return this.issueTokens(user.id, user.email, user.role);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user) throw new UnauthorizedException({ code: 'INVALID_CREDENTIALS', message: 'Wrong email or password' });

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException({ code: 'INVALID_CREDENTIALS', message: 'Wrong email or password' });

    await this.prisma.user.update({ where: { id: user.id }, data: { lastActiveAt: new Date() } });
    return this.issueTokens(user.id, user.email, user.role);
  }

  async refresh(rawToken: string) {
    if (!rawToken) throw new BadRequestException({ code: 'NO_REFRESH', message: 'Refresh token required' });
    const tokenHash = hashToken(rawToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { id: true, email: true, role: true } } },
    });
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException({ code: 'INVALID_REFRESH', message: 'Refresh token invalid' });
    }
    await this.prisma.refreshToken.delete({ where: { id: stored.id } });
    return this.issueTokens(stored.user.id, stored.user.email, stored.user.role);
  }

  async logout(rawToken: string) {
    if (!rawToken) return { ok: true };
    const tokenHash = hashToken(rawToken);
    await this.prisma.refreshToken.deleteMany({ where: { tokenHash } });
    return { ok: true };
  }

  private async issueTokens(userId: string, email: string, role: 'USER' | 'PARTNER' | 'ADMIN') {
    const accessTtl = process.env.JWT_ACCESS_TTL ?? '15m';
    const refreshTtl = process.env.JWT_REFRESH_TTL ?? '30d';

    const accessToken = await this.jwt.signAsync(
      { sub: userId, email, role },
      { expiresIn: accessTtl },
    );

    const refreshRaw = randomBytes(REFRESH_BYTES).toString('hex');
    const expiresAt = new Date(Date.now() + parseDurationMs(refreshTtl));
    await this.prisma.refreshToken.create({
      data: { userId, tokenHash: hashToken(refreshRaw), expiresAt },
    });

    return {
      ok: true,
      accessToken,
      refreshToken: refreshRaw,
      tokenType: 'Bearer',
      expiresAt: expiresAt.toISOString(),
    };
  }
}
