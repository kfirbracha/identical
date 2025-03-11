import { Injectable, Logger, NestMiddleware } from '@nestjs/common';

@Injectable()
export class RawBodyMiddleware implements NestMiddleware {
  private logger = new Logger('RawBodyMiddleware');

  use(req: any, res: any, next: () => void) {
    this.logger.log('RawBodyMiddleware initialized');
    req.rawBody = '';

    req.on('data', (chunk: any) => {
      this.logger.log('Data chunk received');
      req.rawBody += chunk;
    });

    req.on('end', () => {
      this.logger.log('Request data fully received');
      next();
    });

    req.on('error', (err: any) => {
      this.logger.error('Error in request stream', err);
      next();
    });
  }
}
