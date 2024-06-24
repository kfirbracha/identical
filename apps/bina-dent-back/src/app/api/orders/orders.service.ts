import { Order } from '@bina-dent-workspace';
import { Injectable } from '@nestjs/common';
import { MailerService } from '../../shared/modules/mailer/mailer.service';
import { FirestoreService } from './../../shared/firestore.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private firestoreService: FirestoreService,
    private mailerService: MailerService
  ) {}
  async create(createOrderDto: Order) {
    return await this.firestoreService.createOrder(createOrderDto);
  }

  async findAll(id?: string) {
    return await this.firestoreService.getAllOrders(id);
  }

  async findOne(id: string) {
    return await this.firestoreService.getOrder(id);
  }

  async findByStatus(status?: string, id?: string) {
    return await this.firestoreService.getOrdersByStatus(status, id);
  }

  async getFormFields() {
    return await this.firestoreService.getFormFields();
  }

  async getQuickViewData(data: {
    pageSize: number;
    userid?: string;
    pageIndex: number;
    previousPageIndex: number;
    id?: string;
    month?: number;
    year?: string;
  }) {
    return await this.firestoreService.getQuickViewData(data);
  }

  async updateOrder(data: CreateOrderDto) {
    return await this.firestoreService.updateOrder(data);
  }

  async uploadFile(file: Express.Multer.File) {
    return await this.firestoreService.uploadFile(file);
  }

  async sendEmail(data: {
    emailAddress: string;
    emailContent?: string;
    emailSubject?: string;
  }) {
    return await this.mailerService.sendMail(
      data.emailAddress,
      data.emailSubject,
      data.emailContent
    );
  }
}
