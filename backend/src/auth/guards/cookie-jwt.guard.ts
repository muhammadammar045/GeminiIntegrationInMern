import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import jwt from 'jsonwebtoken';

@Injectable()
export class CookieJwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const token = req?.cookies?.auth_token;
    if (!token) {
      throw new UnauthorizedException();
    }
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      req.user = payload;
      return true;
    } catch (err) {
      throw new UnauthorizedException();
    }
  }
}


