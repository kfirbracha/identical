import { Module } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, FirestoreService],
})
export class AuthModule {}
