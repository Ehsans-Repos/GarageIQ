import { Body, Controller, Get, Post, Query, Redirect, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { Public } from './public.decorator';
import { RefreshDto, SignupDto, VerifyOtpDto } from './dto/auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // Returns the JWT payload attached by JwtAuthGuard — quick identity check
  @Get('me')
  getMe(@Req() req: Request) {
    return req.user;
  }

  // Step 1 — send email OTP
  @Public()
  @Post('signup')
  signup(@Body() dto: SignupDto) {
    return this.authService.sendOtp(dto.email);
  }

  // Step 2 — verify OTP, get tokens
  @Public()
  @Post('verify-otp')
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto.email, dto.token);
  }

  // Refresh access token
  @Public()
  @Post('refresh')
  refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto.refresh_token);
  }

  // Redirect browser to Google OAuth
  @Public()
  @Get('google')
  googleAuth(@Res() res: Response) {
    const { url } = this.authService.getGoogleAuthUrl();
    return res.redirect(url);
  }

  // Handle Google OAuth callback — exchanges code, redirects to frontend with tokens in hash
  @Public()
  @Get('google/callback')
  async googleCallback(@Query('code') code: string, @Res() res: Response) {
    const redirectUrl = await this.authService.handleGoogleCallback(code);
    return res.redirect(redirectUrl);
  }
}
