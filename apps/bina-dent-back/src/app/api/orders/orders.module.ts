import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { CookieMiddleware } from '../../shared/middlewares/cookie.middleware';
import { MailerModule } from '../../shared/modules/mailer/mailer.module';
import { PdfService } from '../../shared/services/pdf/pdf.service';
import { UsersService } from '../users/users.service';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [MailerModule],
  controllers: [OrdersController],
  providers: [OrdersService, FirestoreService, UsersService, PdfService],
})
export class OrdersModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CookieMiddleware).forRoutes(OrdersController);
    // consumer.apply(RawBodyMiddleware).forRoutes(OrdersController);
  }
}
