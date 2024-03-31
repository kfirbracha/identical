import { Injectable, NestMiddleware } from '@nestjs/common';
import Csrf from 'csrf';
import { Request, Response } from 'express';
@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  private csrfProtection;
  constructor() {
    this.csrfProtection = new Csrf();
  }
  use(req: Request, res: Response, next: () => void) {
    const secret = this.csrfProtection.secretSync();
    const token = this.csrfProtection.create(secret);
    res.locals.csrfToken = token;
    next();
  }
}
