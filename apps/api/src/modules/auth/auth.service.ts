import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../../db/prisma.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async signup(email: string, fullName: string) {
    const normalized = email.toLowerCase().trim();
    let user = await this.prisma.user.findUnique({ where: { email: normalized } });
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email: normalized,
          fullName,
          authProvider: "email",
        },
      });
    }
    await this.sendOtp(normalized);
    return { user_id: user.id, otp_sent: true };
  }

  async sendOtp(email: string) {
    const code = this.config.get<boolean>("OTP_DEV_MODE")
      ? this.config.get<string>("DEV_OTP_CODE", "123456")
      : String(Math.floor(100000 + Math.random() * 900000));

    await this.prisma.otpCode.deleteMany({ where: { email } });
    await this.prisma.otpCode.create({
      data: {
        email,
        code,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    if (this.config.get<boolean>("OTP_DEV_MODE")) {
      console.log(`[DEV OTP] ${email}: ${code}`);
    }
  }

  async verifyOtp(email: string, otp: string) {
    const normalized = email.toLowerCase().trim();
    const record = await this.prisma.otpCode.findFirst({
      where: { email: normalized, code: otp, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
    if (!record) throw new UnauthorizedException("Invalid or expired OTP");

    const user = await this.prisma.user.findUnique({ where: { email: normalized } });
    if (!user) throw new BadRequestException("User not found");

    await this.prisma.otpCode.deleteMany({ where: { email: normalized } });
    return this.issueTokens(user.id, user.email ?? normalized, user.fullName);
  }

  async googleLogin(_idToken: string) {
    throw new BadRequestException("Google OAuth not configured in MVP dev");
  }

  async refresh(refreshToken: string) {
    const tokens = await this.prisma.refreshToken.findMany({
      where: { expiresAt: { gt: new Date() } },
    });
    for (const t of tokens) {
      const match = await bcrypt.compare(refreshToken, t.tokenHash);
      if (match) {
        const user = await this.prisma.user.findUnique({ where: { id: t.userId } });
        if (!user) break;
        const access_token = await this.jwt.signAsync({
          sub: user.id,
          email: user.email,
        });
        return { access_token };
      }
    }
    throw new UnauthorizedException("Invalid refresh token");
  }

  private async issueTokens(userId: string, email: string, fullName: string | null) {
    const access_token = await this.jwt.signAsync({ sub: userId, email });
    const refresh_token = await this.createRefreshToken(userId);
    return {
      access_token,
      refresh_token,
      user: { id: userId, email, full_name: fullName },
    };
  }

  private async createRefreshToken(userId: string) {
    const raw = `${userId}.${Date.now()}.${Math.random()}`;
    const tokenHash = await bcrypt.hash(raw, 10);
    const days = 7;
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
      },
    });
    return raw;
  }
}
