import { Module } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { MailerModule } from '../../shared/modules/mailer/mailer.module';
import { UsersService } from '../users/users.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [MailerModule],
  controllers: [AuthController],
  providers: [AuthService, FirestoreService, UsersService],
})
export class AuthModule {}
