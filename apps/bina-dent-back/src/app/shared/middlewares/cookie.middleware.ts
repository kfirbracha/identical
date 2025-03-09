import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { Request, Response } from 'express';

@Injectable()
export class CookieMiddleware implements NestMiddleware {
  private logger = new Logger('CookieMiddleware');
  use(req: Request, res: Response, next: () => void) {
    const cookie = req.cookies.__session;
    this.logger.log('Cookie Value : ', cookie);

    if (!cookie || !cookie?.length) {
      this.logger.log('Not Authenticated');
      res.status(401).send('Not Authenticated');
    } else {
      this.logger.log('Authenticated');
      next();
    }
  }
}
