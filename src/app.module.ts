import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { AppController } from './app.controller';
import { LoggerModule } from 'nestjs-pino';
import { ClsModule, ClsServiceManager, ClsMiddleware } from 'nestjs-cls';
import { SessionMiddleware } from './session.middleware';
import { PrometheusModule, makeCounterProvider } from '@willsoto/nestjs-prometheus';
import { MetricsMiddleware } from './metrics.middleware';

const httpRequestsCounterProvider = makeCounterProvider({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests received',
  labelNames: ['method', 'status_code'],
});

@Module({
  imports: [
    PrometheusModule.register({
      controller: false,
    }),
    ClsModule.forRoot({
      global: true,
      middleware: { mount: false },
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV !== 'production'
            ? {
              target: 'pino-pretty',
              options: {
                singleLine: true,
              },
            }
            : undefined,
        mixin() {
          try {
            const cls = ClsServiceManager.getClsService();
            if (cls && cls.isActive()) {
              const sessionId = cls.get('sessionId');
              if (sessionId) {
                return { sessionId };
              }
            }
          } catch (e) {
            // ignore safely
          }
          return {};
        },
      },
    }),
  ],
  controllers: [AppController],
  providers: [httpRequestsCounterProvider],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(ClsMiddleware, SessionMiddleware, MetricsMiddleware).forRoutes('*');
  }
}
