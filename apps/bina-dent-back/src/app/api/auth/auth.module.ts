import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { MailerModule } from '../../shared/modules/mailer/mailer.module';
import { PaypalService } from '../../shared/services/paypal/paypal.service';
import { UsersService } from '../users/users.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [MailerModule, HttpModule],
  controllers: [AuthController],
  providers: [AuthService, FirestoreService, UsersService, PaypalService],
})
export class AuthModule {}
