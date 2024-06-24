import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { CookieMiddleware } from '../../shared/middlewares/cookie.middleware';
import { MailerModule } from '../../shared/modules/mailer/mailer.module';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [MailerModule],
  controllers: [OrdersController],
  providers: [OrdersService, FirestoreService],
})
export class OrdersModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CookieMiddleware).forRoutes(OrdersController);
  }
}
