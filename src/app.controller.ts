import { Controller, Get, Query } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { Instrument } from './instrument.decorator';

@Controller()
export class AppController {
  constructor(
    @InjectPinoLogger(AppController.name)
    private readonly logger: PinoLogger,
  ) { }

  @Get('hello_world')
  @Instrument('hello_world_calls_total')
  getHello(@Query('name') name?: string): string {
    this.logger.info({ name }, 'Hello world endpoint called');
    if (name === 'error') {
      throw new Error('Simulated failure for metric tracking');
    }
    return `Hello, ${name || 'World'}!`;
  }
}
