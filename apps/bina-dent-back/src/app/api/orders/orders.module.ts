import { Module } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService, FirestoreService],
})
export class OrdersModule {}
