import { Order, User } from '@bina-dent-workspace';
import { Injectable } from '@nestjs/common';
import { MailerService } from '../../shared/modules/mailer/mailer.service';
import { PdfService } from '../../shared/services/pdf/pdf.service';
import { UsersService } from '../users/users.service';
import { FirestoreService } from './../../shared/firestore.service';
import { AddMessage } from './dto/add-message.dto';
import { CreateOrderDto } from './dto/create-order.dto';

enum paymentStatus {
  COMPLETED = 'completed',
  LATE = 'late',
  PAID_PARTIALLY = 'paidPartially',
  PENDING = 'pending',
}
@Injectable()
export class OrdersService {
  constructor(
    private firestoreService: FirestoreService,
    private mailerService: MailerService,
    private pdfService: PdfService,
    private userService: UsersService
  ) {}
  async create(createOrderDto: Order, cookie: string) {
    console.log('init create log');
    const orderResponse = await this.firestoreService.createOrder(
      createOrderDto
    );
    console.log({ orderResponse });

    if (orderResponse.success) {
      const order = orderResponse.order as Order;
      const htmlTemplate = await this.mailerService.orderHtmlTemplate(order);
      console.log({ htmlTemplate });

      const pdf = await this.pdfService.generatePdf(htmlTemplate);
      console.log({ pdf });

      const user = await this.userService.findOne(cookie);
      const mail = await this.mailerService.sendMail(
        'officeidentical@gmail.com',
        // 'kfirbracha@gmail.com',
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
      console.log({ mail });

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
    const response = await this.firestoreService.getOrdersByStatus(status, id);
    return response
      .map((order: any) => {
        return {
          ...order,
          lastResponseDate: order.orderDetails?.['תגובות'].length
            ? order.orderDetails['תגובות'].reduce(
                (curr: any, prev: any) =>
                  curr?.creationDate > prev?.creationDate
              ).creationDate
            : order.creationDate,
        };
      })
      .sort((a, b) => parseInt(b.order, 10) - parseInt(a.order, 10));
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
    if (data.status === 'processing') {
      const user: User = await this.firestoreService.getUsers(data.userId);
      console.log({ user });
      console.log('IM A USER');
      this.sendEmail({
        emailAddress: user.email,
        emailSubject: `הזמנה מס׳ ${data.order}`,
        emailContent: `
        הזמנה מס׳ ${data.order} ��עדכנה לסטטוס ${data.status} 
        ותסופק עד 7 ימי עבודה 
        `,
      });
      const reducedClientBalance =
        await this.firestoreService.reduceUserBalance(
          data.userId,
          data.orderTotalPrice
        );
      if (reducedClientBalance.success) {
        data.paymentStatus = reducedClientBalance.paidStatus
          ? reducedClientBalance.paidStatus
          : data.paymentStatus;
        return await this.firestoreService.updateOrder(data);
      } else {
        throw Error('ERROR');
      }
    } else {
      return await this.firestoreService.updateOrder(data);
    }
  }

  async uploadFile(file: Express.Multer.File) {
    return await this.firestoreService.uploadFile(file);
  }

  async uploadNewPayment(file: Express.Multer.File, userId: string) {
    const payment = await this.firestoreService.uploadFile(file, 'payments/');
    const user = await this.userService.findOne(userId);
    await this.userService.update(user.id, {
      ...user,
      paymentDocuments: [
        ...(user.paymentDocuments || []),
        { payment, date: Date.now() },
      ],
    });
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

  async addMessage(message: AddMessage) {
    const email = await this.sendEmail({
      emailAddress: 'identicallabo@gmail.com',
      emailSubject: `תגובה חדשה מהזמנה מס׳ ${message.orderId}`,
      emailContent: `
      מאת : ${message.author} .
      תוכן : ${message.body} , 
      מסמכים : ${message.image},
      `,
    });
    console.log('EMAIL SENT : ', email);

    return await this.firestoreService.addMessage(message);
  }

  async updateField(data: any) {
    return await this.firestoreService.updateField(data);
  }
}
