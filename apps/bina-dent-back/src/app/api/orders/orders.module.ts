import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { CookieMiddleware } from '../../shared/middlewares/cookie.middleware';
import { LoggerMiddleware } from '../../shared/middlewares/logger.middleware';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService, FirestoreService],
})
export class OrdersModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes(OrdersController);
    consumer.apply(CookieMiddleware).forRoutes(OrdersController);
  }
}
