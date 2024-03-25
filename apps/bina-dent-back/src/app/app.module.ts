import { Module } from '@nestjs/common';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FirestoreService } from './shared/firestore.service';
import { UsersModule } from './api/users/users.module';
import { OrdersModule } from './api/orders/orders.module';
import { AuthModule } from './api/auth/auth.module';

@Module({
  imports: [UsersModule, OrdersModule, AuthModule],
  controllers: [AppController],
  providers: [AppService, FirestoreService],
})
export class AppModule {}
