import { IsEmail, IsString, Length } from 'class-validator';

export class SignupDto {
  @IsEmail()
  email: string;
}

export class VerifyOtpDto {
  @IsEmail()
  email: string;

  @IsString()
  @Length(6, 6)
  token: string;
}

export class RefreshDto {
  @IsString()
  refresh_token: string;
}
