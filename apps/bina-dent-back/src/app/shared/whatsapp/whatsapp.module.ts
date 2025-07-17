import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HolidaysModule } from '../../api/holidays/holidays.module';
import { WhatsappService } from './whatsapp.service';

@Module({
  imports: [HttpModule, HolidaysModule],
  providers: [WhatsappService],
  exports: [WhatsappService],
})
export class WhatsappModule {}
