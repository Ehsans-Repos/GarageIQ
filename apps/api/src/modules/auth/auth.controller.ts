import { Body, Controller, Post } from "@nestjs/common";
import { IsEmail, IsString, Length, MinLength } from "class-validator";
import { AuthService } from "./auth.service";

class SignupDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(1)
  full_name!: string;
}

class VerifyOtpDto {
  @IsEmail()
  email!: string;

  @IsString()
  @Length(6, 6)
  otp!: string;
}

class RefreshDto {
  @IsString()
  refresh_token!: string;
}

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("signup")
  signup(@Body() dto: SignupDto) {
    return this.auth.signup(dto.email, dto.full_name);
  }

  @Post("verify-otp")
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.auth.verifyOtp(dto.email, dto.otp);
  }

  @Post("google")
  google(@Body() body: { id_token?: string }) {
    return this.auth.googleLogin(body.id_token ?? "");
  }

  @Post("refresh")
  refresh(@Body() dto: RefreshDto) {
    return this.auth.refresh(dto.refresh_token);
  }
}
