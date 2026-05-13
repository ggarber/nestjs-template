import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ClsService } from 'nestjs-cls';

@Injectable()
export class SessionMiddleware implements NestMiddleware {
  constructor(private readonly cls: ClsService) { }

  use(req: Request, res: Response, next: NextFunction) {
    const sessionId = 'sess-' + Math.random().toString(36).substring(2, 9);
    this.cls.set('sessionId', sessionId);

    (req as any).sessionId = sessionId;
    next();
  }
}
