import { Module } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { MailerModule } from '../../shared/modules/mailer/mailer.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [MailerModule],
  controllers: [UsersController],
  providers: [UsersService, FirestoreService],
})
export class UsersModule {}
