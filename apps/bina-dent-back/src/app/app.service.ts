import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getData(): { message: string } {
    console.log('kfir');

    return { message: 'Hello API' };
  }
}
