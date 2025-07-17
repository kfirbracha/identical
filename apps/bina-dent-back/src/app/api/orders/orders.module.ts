import { HttpModule } from '@nestjs/axios';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { MailerModule } from '../../shared/modules/mailer/mailer.module';
import { PaypalService } from '../../shared/services/paypal/paypal.service';
import { PdfService } from '../../shared/services/pdf/pdf.service';
import { WhatsappModule } from '../../shared/whatsapp/whatsapp.module';
import { HolidaysService } from '../holidays/holidays.service';
import { UsersService } from '../users/users.service';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
@Module({
  imports: [MailerModule, WhatsappModule, HttpModule],
  controllers: [OrdersController],
  providers: [
    OrdersService,
    FirestoreService,
    UsersService,
    PdfService,
    HolidaysService,
    PaypalService,
  ],
})
export class OrdersModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // consumer.apply(CookieMiddleware).forRoutes(OrdersController);
    // consumer.apply(RawBodyMiddleware).forRoutes(OrdersController);
  }
}
