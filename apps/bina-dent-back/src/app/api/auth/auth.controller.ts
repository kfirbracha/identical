import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private userService: UsersService
  ) {}

  @Post('login')
  async create(
    @Body() createAuthDto: CreateAuthDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const loginResponse = await this.authService.login(createAuthDto);
    if (loginResponse) {
      const date = new Date();
      res.cookie('s_l', loginResponse.id, {
        expires: new Date(date.getTime() + 24 * 60 * 60 * 1000),
      });
    }
    return loginResponse;
  }

  @Post('status')
  async status(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const cookie = req.cookies.s_l;
    if (cookie) {
      const user = await this.userService.findOne(cookie);
      return user;
    }
    return null;
  }
}
