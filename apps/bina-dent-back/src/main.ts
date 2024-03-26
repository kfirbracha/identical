/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */
declare const module: any;
import { NestFactory } from '@nestjs/core';

import { http } from '@google-cloud/functions-framework';
import { ConfigService } from '@nestjs/config';
import { ExpressAdapter } from '@nestjs/platform-express';
import express from 'express';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { AppModule } from './app/app.module';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const ecsFormat = require('@elastic/ecs-winston-format');
const server = express();
async function bootstrap(expressInstance: any) {
  const app = await NestFactory.create(
    AppModule,
    new ExpressAdapter(expressInstance),
    {
      logger: WinstonModule.createLogger({
        transports: [
          new winston.transports.Console({
            format: winston.format.combine(
              ecsFormat(),
              winston.format.colorize({
                colors: {
                  error: 'red',
                  warn: 'yellow',
                  info: 'green',
                  verbose: 'cyan',
                  debug: 'blue',
                },
                level: true,
                all: true,
              })
            ),
          }),
        ],
      }),
    }
  );
  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);
  app.enableCors();

  const config = app.get(ConfigService);
  console.log('port is number ', config.get('PORT'));

  // const port = process.env.PORT || 3000;
  // await app.listen(port);
  // Logger.log(
  //   `🚀 Application is running on: http://localhost:${port}/${globalPrefix}`
  // );
  return app.init();
}

bootstrap(server).then(async (v) => {
  console.log('Starting devepopment server on port ', process.env.PORT);
  await v.listen(process.env.PORT || 3000);
  if (module.hot) {
    module.hot.accept();
    module.hot.dispose(async () => {
      await v.close();
    });
  }
});

if (process.env.NODE_ENV === 'production') {
  http('nestApi', server);
}
