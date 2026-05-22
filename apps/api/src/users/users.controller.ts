import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(_usersService: UsersService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile() {
    // TODO: Implement
  }

  @Get('progress')
  @ApiOperation({ summary: 'Get user progress history' })
  async getProgress() {
    // TODO: Implement
  }
}
