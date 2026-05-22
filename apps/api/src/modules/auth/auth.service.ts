import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import ws from 'ws';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  private anonClient: SupabaseClient;
  private adminClient: SupabaseClient;

  constructor(private usersService: UsersService) {
    const url = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !anonKey || !serviceRoleKey) {
      throw new Error(
        'SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY must be set',
      );
    }

    this.anonClient = createClient(url, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      realtime: { transport: ws as any },
    });
    this.adminClient = createClient(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      realtime: { transport: ws as any },
    });
  }

  async sendOtp(email: string) {
    const { error } = await this.anonClient.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });
    if (error) throw new BadRequestException(error.message);
    return { message: 'OTP sent to your email.' };
  }

  async verifyOtp(email: string, token: string) {
    const { data, error } = await this.anonClient.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });

    if (error || !data.session || !data.user) {
      throw new UnauthorizedException(error?.message || 'Invalid or expired OTP');
    }

    await this.usersService.upsertFromAuth({
      id: data.user.id,
      email: data.user.email ?? null,
      authProvider: 'email',
    });

    return {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_in: data.session.expires_in,
    };
  }

  async refresh(refreshToken: string) {
    const { data, error } = await this.anonClient.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error || !data.session) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    return {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_in: data.session.expires_in,
    };
  }

  getGoogleAuthUrl() {
    // Use implicit flow so Supabase redirects directly to the frontend with tokens
    // in the URL hash — avoids PKCE code_verifier mismatch on server-side exchange.
    const frontendCallback = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/callback`;
    return {
      url: `${process.env.SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(frontendCallback)}&flow_type=implicit`,
    };
  }

  async handleGoogleCallback(code: string): Promise<string> {
    const { data, error } = await this.anonClient.auth.exchangeCodeForSession(code);

    if (error || !data.session || !data.user) {
      throw new UnauthorizedException(error?.message || 'Google auth failed');
    }

    await this.usersService.upsertFromAuth({
      id: data.user.id,
      email: data.user.email ?? null,
      authProvider: 'google',
    });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const params = new URLSearchParams({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    });
    return `${frontendUrl}/auth/callback#${params.toString()}`;
  }
}
