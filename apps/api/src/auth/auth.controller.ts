import { Controller, Post } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from '../shared/decorators/public.decorator';
import { AuthService } from './auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(_authService: AuthService) {}

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Register a new user with email and password' })
  async register() {
    // TODO: Implement
  }

  @Post('login')
  @Public()
  @ApiOperation({ summary: 'Login with email and password' })
  async login() {
    // TODO: Implement
  }

  @Post('google')
  @Public()
  @ApiOperation({ summary: 'Login or register with Google OAuth' })
  async googleAuth() {
    // TODO: Implement
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh JWT token' })
  async refresh() {
    // TODO: Implement
  }

  @Post('forgot-password')
  @Public()
  @ApiOperation({ summary: 'Request password reset' })
  async forgotPassword() {
    // TODO: Implement
  }

  @Post('reset-password')
  @Public()
  @ApiOperation({ summary: 'Reset password with token' })
  async resetPassword() {
    // TODO: Implement
  }
}
