import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MetricsModule } from './metrics.module';
import { Logger } from 'nestjs-pino';
import * as net from 'net';

function getAvailablePort(startPort: number): Promise<number> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(startPort, () => {
      const port = (server.address() as net.AddressInfo).port;
      server.close(() => resolve(port));
    });
    server.on('error', () => {
      resolve(getAvailablePort(startPort + 1));
    });
  });
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));
  const port = await getAvailablePort(process.env.PORT ? parseInt(process.env.PORT, 10) : 3000);
  await app.listen(port);
  console.log(`Application is running on: ${await app.getUrl()}`);

  const metricsApp = await NestFactory.create(MetricsModule, { logger: false });
  const metricsPort = process.env.METRICS_PORT ? parseInt(process.env.METRICS_PORT, 10) : 8081;
  await metricsApp.listen(metricsPort);
  console.log(`Metrics are running on: http://localhost:${metricsPort}/metrics`);
}
bootstrap();
