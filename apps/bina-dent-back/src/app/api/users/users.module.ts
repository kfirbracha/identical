import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { MailerModule } from '../../shared/modules/mailer/mailer.module';
import { PaypalService } from '../../shared/services/paypal/paypal.service';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [MailerModule, HttpModule],
  controllers: [UsersController],
  providers: [UsersService, FirestoreService, PaypalService],
})
export class UsersModule {}
