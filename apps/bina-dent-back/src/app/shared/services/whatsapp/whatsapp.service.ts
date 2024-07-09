import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
@Injectable()
export class WhatsappService {
  private readonly apiUrl: string =
    'https://graph.facebook/v20.0/{PHONE_NUMBER_ID}/messages';
  private readonly apiKey: string = 'my-api-key-here';
  constructor(private httpService: HttpService) {}
  async sendMessage(to: string, message: string): Promise<any> {
    const headers = {
      Authorization: this.apiKey,
      'Content-Type': 'application/json',
    };
    const data = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: {
        body: message,
      },
    };
    return (
      await firstValueFrom(
        this.httpService.post(this.apiUrl, data, { headers })
      )
    ).data;
  }
}
