import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Permissions, Roles } from '../common/decorators/auth.decorators';
import { GetUser } from '../common/decorators/user.decorator';
import { User } from '../entities/user.entity';

@Controller('users')
@UseGuards(AuthGuard('jwt'))
export class UsersController {
  @Get('profile')
  getProfile(@GetUser() user: User) {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roles: user.roles.map(role => role.name),
      permissions: user.roles.flatMap(role => role.permissions.map(permission => permission.name)),
    };
  }

  @Get('admin-only')
  @UseGuards(RolesGuard)
  @Roles('admin')
  getAdminData(@GetUser() user: User) {
    return {
      message: 'This is admin-only data',
      user: user.email,
    };
  }

  @Get('read-users')
  @UseGuards(PermissionsGuard)
  @Permissions('read:users')
  getUsers(@GetUser() user: User) {
    return {
      message: 'This requires read:users permission',
      user: user.email,
    };
  }
}
