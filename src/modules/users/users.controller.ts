/**
 * UsersController — authenticated user endpoints.
 * Requires Bearer token (global JwtAuthGuard). Use @CurrentUser() for identity.
 */
import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '@src/common/decorators/current-user.decorator';
import { JwtPayload } from '@src/common/interfaces/jwt-payload.interface';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current authenticated user profile' })
  getMe(@CurrentUser() user: JwtPayload) {
    return this.usersService.getProfile(user.sub);
  }
}
