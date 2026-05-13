import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('hello_world')
  getHello(): string {
    return 'Hello, World!';
  }
}
