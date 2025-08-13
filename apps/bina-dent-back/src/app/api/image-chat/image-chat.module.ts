import { Module } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { MailerService } from '../../shared/modules/mailer/mailer.service';
import { ImageChatController } from './image-chat.controller';
import { ImageChatService } from './image-chat.service';

@Module({
  controllers: [ImageChatController],
  providers: [ImageChatService, FirestoreService, MailerService],
  exports: [ImageChatService],
})
export class ImageChatModule {}
