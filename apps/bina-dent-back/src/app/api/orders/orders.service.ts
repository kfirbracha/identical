import { Order } from '@bina-dent-workspace';
import { Injectable } from '@nestjs/common';
import { MailerService } from '../../shared/modules/mailer/mailer.service';
import { PdfService } from '../../shared/services/pdf/pdf.service';
import { UsersService } from '../users/users.service';
import { FirestoreService } from './../../shared/firestore.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private firestoreService: FirestoreService,
    private mailerService: MailerService,
    private pdfService: PdfService,
    private userService: UsersService
  ) {}
  async create(createOrderDto: Order, cookie: string) {
    const orderResponse = await this.firestoreService.createOrder(
      createOrderDto
    );
    if (orderResponse.success) {
      const order = orderResponse.order as Order;
      const pdf = await this.pdfService.generatePdf(
        await this.mailerService.orderHtmlTemplate(order)
      );
      console.log(pdf);
      const user = await this.userService.findOne(cookie);
      this.mailerService.sendMail(
        'kfirbracha@gmail.com',
        'הזמנה חדשה מס׳ #' + order?.order,
        '',
        [
          {
            filename: `הזמנה חדשה #${order?.order}.pdf`,
            content: pdf,
            contentType: 'application/pdf',
          },
        ]
      );
      return orderResponse;
    }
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
