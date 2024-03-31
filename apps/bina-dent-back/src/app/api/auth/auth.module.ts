import { Module } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { UsersService } from '../users/users.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, FirestoreService, UsersService],
})
export class AuthModule {}
