import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';

@Module({
  providers: [WhatsappService, HttpModule],
  exports: [WhatsappService],
  imports: [HttpModule],
})
export class WhatsappModule {}
