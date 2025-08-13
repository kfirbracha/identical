import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';

import { ConfigModule } from '@nestjs/config';
import { AiAgentModule } from './api/ai-agent/ai-agent.module';
import { AuthModule } from './api/auth/auth.module';
import { HolidaysModule } from './api/holidays/holidays.module';
import { ImageChatModule } from './api/image-chat/image-chat.module';
import { OrdersModule } from './api/orders/orders.module';
import { UsersModule } from './api/users/users.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FirestoreService } from './shared/firestore.service';
import { CacheControlMiddleware } from './shared/middlewares/cache-control.middleware';
import { CsrfMiddleware } from './shared/middlewares/csrf.middleware';
import { LoggerMiddleware } from './shared/middlewares/logger.middleware';
import { MailerModule } from './shared/modules/mailer/mailer.module';
import { PdfService } from './shared/services/pdf/pdf.service';
import { WhatsappModule } from './shared/whatsapp/whatsapp.module';
import { getEnvPath } from './utils/env.config';

console.log('PROCCESS ENV ', process.env.NODE_ENV);

const envFilePath: string =
  process.env.NODE_ENV === 'development'
    ? getEnvPath('apps/bina-dent-back/src/environment')
    : getEnvPath('dist/apps/bina-dent-back/environment');
console.log(envFilePath);

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath, isGlobal: true }),
    UsersModule,
    OrdersModule,
    AuthModule,
    MailerModule,
    WhatsappModule,
    HolidaysModule,
    AiAgentModule,
    ImageChatModule,
  ],
  controllers: [AppController],
  providers: [AppService, FirestoreService, PdfService, WhatsappModule],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CsrfMiddleware).forRoutes('*');
    consumer.apply(LoggerMiddleware).forRoutes('*');
    consumer.apply(CacheControlMiddleware).forRoutes('*');
  }
}
