import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserBalanceDto } from './dto/update-user-balance.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(@Body() createUserDto: CreateUserDto) {
    return await this.usersService.create(createUserDto);
  }

  @Post('get-users')
  async findAll(@Body() getUsers: { id?: string }) {
    return await this.usersService.findAll(getUsers.id);
  }

  @Post('update-user-data')
  async updateUserData(@Body() data: any) {
    return await this.usersService.updateUserData(data);
  }

  @Post('add-user-balance')
  async addUserBalance(@Body() data: UpdateUserBalanceDto) {
    return await this.usersService.addUserBalance(data);
  }

  @Post('top-up-user-balance')
  async topUpUserBalance(@Body() data: { userId: string; amount: number }) {
    return await this.usersService.topUpUserBalance(data);
  }
  @Post('add-balance')
  async addBalance(@Body() data: { userId: string; amount: number }) {
    return await this.usersService.addBalance(data.userId, data.amount);
  }

  @Post('get-user-by-email')
  async getUserByEmail(@Body() data: { email: string }) {
    console.log('data', data);
    return await this.usersService.getUserByEmail(data.email);
  }

  @Post('register-fcm-token')
  async registerFcmToken(
    @Body()
    data: {
      userId: string;
      token: string;
    }
  ) {
    return await this.usersService.registerFcmToken(data.userId, data.token);
  }

  @Post('unregister-fcm-token')
  async unregisterFcmToken(
    @Body()
    data: {
      userId: string;
      token: string;
    }
  ) {
    return await this.usersService.unregisterFcmToken(data.userId, data.token);
  }

  @Post('cancel-subscription')
  async cancelSubscription(@Body() data: any) {
    return await this.usersService.cancelSubscription(data);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    console.log('ID');

    return await this.usersService.findOne(id);
  }

  @Post(':id')
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    console.log({ id });

    return await this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.usersService.remove(id);
  }
}
