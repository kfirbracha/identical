import { Module } from '@nestjs/common';
import { FirestoreService } from '../../firestore.service';
import { MailerService } from './mailer.service';

@Module({
  providers: [MailerService, FirestoreService],
  exports: [MailerService],
})
export class MailerModule {}
