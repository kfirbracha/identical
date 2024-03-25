import { Module } from '@nestjs/common';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FirestoreService } from './shared/firestore.service';
import { UsersModule } from './api/users/users.module';
import { OrdersModule } from './api/orders/orders.module';

@Module({
  imports: [UsersModule, OrdersModule],
  controllers: [AppController],
  providers: [AppService, FirestoreService],
})
export class AppModule {}
