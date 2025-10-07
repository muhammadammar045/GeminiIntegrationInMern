import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
  Logger,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private readonly logger = new Logger(AuthController.name);

  @Post('register')
  async register(@Body() registerDto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    this.logger.log(`HTTP POST /auth/register`);
    const result = await this.authService.register(registerDto);
    // Set httpOnly auth cookie
    res.cookie('auth_token', result.access_token, {
      httpOnly: true,
      secure: false, // set true in production with HTTPS
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return result;
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Body() loginDto: LoginDto, @Request() req, @Res({ passthrough: true }) res: Response) {
    this.logger.log(`HTTP POST /auth/login email=${loginDto?.email}`);
    const result = await this.authService.login(req.user);
    res.cookie('auth_token', result.access_token, {
      httpOnly: true,
      secure: false, // set true in production with HTTPS
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return result;
  }

  @Get('profile')
  getProfile(@Request() req) {
    this.logger.log(
      `Auth token before profile: header=${req?.headers?.authorization || 'null'} cookie=${req?.cookies?.auth_token || 'null'}`
    );
    this.logger.log(`HTTP GET /auth/profile (public)`);
    return { message: 'Public profile endpoint (no auth)', user: req.user || null };
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    this.logger.log(`HTTP POST /auth/logout`);
    res.clearCookie('auth_token', {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
    });
    return { message: 'Logged out' };
  }
}
