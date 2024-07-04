import { Injectable } from '@nestjs/common';
import axios, { AxiosResponse } from 'axios';

@Injectable()
export class WhatsappService {
  private readonly apiUrl: string =
    'https://graph.facebook/v20.0/{PHONE_NUMBER_ID}/messages';
  private readonly apiKey: string = 'my-api-key-here';

  async sendMessage(to: string, message: string): Promise<AxiosResponse<any>> {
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
    return (await axios.post(this.apiUrl, data, { headers }))?.data;
  }
}
