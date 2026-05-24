import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface JwtUserPayload {
  sub: string;
  email: string;
  role: 'USER' | 'PARTNER' | 'ADMIN';
}

export const CurrentUser = createParamDecorator<keyof JwtUserPayload | undefined>(
  (key, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    const user = req.user as JwtUserPayload;
    return key ? user?.[key] : user;
  },
);
