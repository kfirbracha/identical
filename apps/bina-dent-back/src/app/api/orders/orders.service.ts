import { Injectable } from '@nestjs/common';
import { FirestoreService } from './../../shared/firestore.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(private firestoreService: FirestoreService) {}
  async create(createOrderDto: CreateOrderDto) {
    return await this.firestoreService.createOrder(createOrderDto);
  }

  async findAll() {
    return await this.firestoreService.getAllOrders();
  }

  async findOne(id: string) {
    return await this.firestoreService.getOrder(id);
  }
}
