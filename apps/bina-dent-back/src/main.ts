/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */
import { NestFactory } from '@nestjs/core';

// import { http, } from '@google-cloud/functions-framework';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ExpressAdapter } from '@nestjs/platform-express';
import * as express from 'express';
import * as functions from 'firebase-functions';
import helmet from 'helmet';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { AppModule } from './app/app.module';
import compression = require('compression');
import cookieParser = require('cookie-parser');
import bodyParser = require('body-parser');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const ecsFormat = require('@elastic/ecs-winston-format');
const server = express.default();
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
  app.use(
    compression({
      level: 6,
      filter: () => true,
      threshold: 0,
    })
  );
  const allowedOrigins = [
    'https://dental-d4473.web.app',
    'http://localhost:4200',
    'http://127.0.0.1:4200', // Add this alternative localhost
  ]; // Update with your allowed origins

  // TEMPORARY PERMISSIVE CORS FOR DEBUGGING
  app.enableCors({
    origin: true, // Allow all origins temporarily
    credentials: true,
    allowedHeaders: [
      'X-Requested-With',
      'privatekey',
      'Content-Type',
      'Content-Length',
      'Authorization',
      'Accept',
      'X-Csrf-Token',
      'Access-Control-Allow-Headers',
      'Origin',
      'Access-Control-Request-Headers',
      'Baggage',
      'Sentry-Trace',
    ],
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  console.log('🔥 USING PERMISSIVE CORS - REMOVE IN PRODUCTION 🔥');
  app.use(cookieParser());
  const config = app.get(ConfigService);
  console.log('port is number ', config.get('PORT'));

  app.use(helmet());
  app.use(bodyParser.json({ limit: '5mb' }));
  app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));
  // const port = process.env.PORT || 3000;
  // await app.listen(port);
  // Logger.log(
  //   `🚀 Application is running on: http://localhost:${port}/${globalPrefix}`
  // );
  return await app.init();
}

// bootstrap(server).then((app) => {
//   app.listen(process.env.PORT || 3000, () => {
//     const logger = new Logger();
//     logger.log(
//       `��� Application is running on: http://localhost:${process.env.PORT}`
//     );
//   });
// });

export const api = functions.https.onRequest(async (req, res) => {
  await bootstrap(server).then((server) => {
    const logger = new Logger('bootstrap');
    logger.log('Starting devepopment server on port ', process.env.PORT);
  });
  server(req, res);
  // server(req, res);
});

//REMOVE WHILE DEPLOYING TO PRODUCTION
// bootstrap(server).then(async (v) => {
//   const logger = new Logger('bootstrap');
//   logger.log('Starting devepopment server on port ', process.env.PORT);
//   await v.listen(process.env.PORT || 3000);
//   // if (module.hot) {
//   //   module.hot.accept();
//   //   module.hot.dispose(async () => {
//   //     await v.close();
//   //   });
//   // }
// });

// if (process.env.NODE_ENV === 'production') {
// }
