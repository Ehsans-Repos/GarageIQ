import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const token = req.headers['x-admin-token'];
    const secret = process.env.JWT_ADMIN_SECRET;
    if (!secret || token !== secret) throw new UnauthorizedException('Invalid admin token');
    return true;
  }
}
