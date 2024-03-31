import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private logger = new Logger('LoggerMiddleware');
  use(req: Request, res: Response, next: NextFunction) {
    this.logger.log('API Request', {
      headers: req.headers,
      bodt: req.body,
      originUrl: req.originalUrl,
    });
    if (next) {
      next();
    }
  }
}
