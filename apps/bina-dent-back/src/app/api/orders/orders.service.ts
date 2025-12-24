import { Order, OrderDetails, OrderStatus, User } from '@bina-dent-workspace';
import { Injectable } from '@nestjs/common';
import * as moment from 'moment';
import { MailerService } from '../../shared/modules/mailer/mailer.service';
import { PdfService } from '../../shared/services/pdf/pdf.service';
import { WhatsappService } from '../../shared/whatsapp/whatsapp.service';
import { HolidaysService } from '../holidays/holidays.service';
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
    private userService: UsersService,
    private whatsappService: WhatsappService,
    private holidaysService: HolidaysService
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
      const push = await this.firestoreService
        .sendPushToUser(order.userId, {
          title: 'הזמנה חדשה',
          body: 'הזמנה חדשה מס׳ #' + order?.order,
          data: {
            orderId: order.id || '',
            orderNumber: order?.order.toString() || '',
          },
        })
        .then((res) => res)
        .catch((err) => err);
      console.log({ mail });
      console.log({ push });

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
        הזמנה מס׳ ${data.order} עדכנה לסטטוס ${data.status} 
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
        const res = await this.firestoreService.updateOrder(data);
        try {
          await this.firestoreService
            .sendPushToUser(data.userId, {
              title: 'עדכון הזמנה',
              body: `הזמנה #${String(data.order)} עודכנה לסטטוס ${String(
                data.status
              )}`,
              data: {
                orderId: String(data.id || ''),
                orderNumber: String(data.order || ''),
                status: String(data.status || ''),
              },
            })
            .then(() => {
              // addNotificationToChat will update the counter automatically
              this.firestoreService.addNotificationToChat({
                userId: data.userId,
                notification: {
                  title: 'עדכון הזמנה',
                  orderId: String(data.id || ''),
                  orderNumber: String(data.order || ''),
                  status: String(data.status || ''),
                },
              });
            });
        } catch (error) {
          console.log({ error });
        }
        return res;
      } else {
        throw Error('ERROR');
      }
    } else {
      const res = await this.firestoreService.updateOrder(data);
      try {
        await this.firestoreService
          .sendPushToUser(data.userId, {
            title: 'עדכון הזמנה',
            body: `הזמנה #${String(data.order)} עודכנה לסטטוס ${String(
              data.status
            )}`,
            data: {
              orderId: String(data.id || ''),
              orderNumber: String(data.order || ''),
              status: String(data.status || ''),
            },
          })
          .then(() => {
            // addNotificationToChat will update the counter automatically
            this.firestoreService.addNotificationToChat({
              userId: data.userId,
              notification: {
                title: 'עדכון הזמנה',
                orderId: String(data.id || ''),
                orderNumber: String(data.order || ''),
                status: String(data.status || ''),
              },
            });
          });
      } catch (error) {
        console.log({ error });
      }
      return res;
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
    const response = await this.firestoreService.addMessage(message);
    if (response) {
      const isAdmin = message.author !== 'NhdhtbQGxyIoU2hny4uB';
      const order = await this.firestoreService.getOrder(message.orderId);
      const notification = await this.firestoreService.sendPushToUser(
        isAdmin ? 'NhdhtbQGxyIoU2hny4uB' : order.userId,
        {
          title: 'תגובה חדשה',
          body: `תגובה חדשה מהזמנה מס׳ ${order.order}`,
          data: {
            orderId: message.orderId,
            url: `/dashboard/ticket/${message.orderId}`,
          },
        }
      );
      console.log({ notification });
    }
    return response;
  }

  async updateField(data: any) {
    return await this.firestoreService.updateField(data);
  }

  async sendWhatsappMessage(data: any) {
    return await this.whatsappService.sendMessage(data.to, data.order);
  }

  async updateOrderStatusWhatsapp() {
    const orders = (await this.firestoreService.getFilteredOrders()) as Order[];
    for (const order of orders) {
      // If the order is rejected, do nothing
      if (order.status === OrderStatus.REJECTED) {
        continue;
      }

      // Calculate the business days
      const businessDays = !order.creationDate
        ? 500
        : await this.calculateBusinessDays(order.creationDate);

      console.log(businessDays);

      // If business days is up to 2, do nothing
      if (businessDays <= 2) {
        continue;
      }

      // If business days is between 2-4 and status is not processing, update to processing
      if (
        businessDays > 2 &&
        businessDays <= 4 &&
        order.status !== OrderStatus.PROCESSING
      ) {
        console.log('UPDATING TO PROCESSING', order.order);
        const updateData: CreateOrderDto = {
          ...order,
          status: OrderStatus.PROCESSING,
          orderDetails: order.orderDetails as OrderDetails,
        };
        console.log({ updateData });
        await this.updateOrder(updateData);
      }
      // If business days is between 4-8 and status is not in progress, update to in progress
      if (
        businessDays > 4 &&
        businessDays <= 8 &&
        order.status !== OrderStatus.IN_PROGRESS
      ) {
        console.log('UPDATING TO IN PROGRESS', order.order);
        const updateData: CreateOrderDto = {
          ...order,
          status: OrderStatus.IN_PROGRESS,
          orderDetails: order.orderDetails as OrderDetails,
        };
        console.log({ updateData });
        await this.updateOrder(updateData);
      }

      // If business days is more than 7, send WhatsApp message
      if (businessDays >= 10 && order.status !== OrderStatus.COMPLETE) {
        const updateData: CreateOrderDto = {
          ...order,
          status: OrderStatus.COMPLETE,
          orderDetails: order.orderDetails as OrderDetails,
        };
        await this.updateOrder(updateData);
      }

      // Send WhatsApp message and push notification only if order status is COMPLETE
      if (order.status === OrderStatus.COMPLETE) {
        const user = await this.userService.findOne(order.userId);
        try {
          await this.firestoreService
            .sendPushToUser(order.userId, {
              title: 'הזמנה מס׳ #' + order.order + ' עודכנה לסטטוס סיום',
              body: 'הזמנה מס׳ #' + order.order + ' עודכנה לסטטוס סיום',
              data: {
                orderId: order.id || '',
                orderNumber: String(order.order || ''),
                status: order.status,
              },
            })
            .then(() => {
              // addNotificationToChat will update the counter automatically
              this.firestoreService.addNotificationToChat({
                userId: order.userId,
                notification: {
                  title: 'הזמנה מס׳ #' + order.order + ' עודכנה לסטטוס סיום',
                  orderId: String(order.id || ''),
                  orderNumber: String(order.order || ''),
                  status: order.status,
                },
              });
            });
        } catch (error) {
          console.log({ error });
        }
        await this.sendWhatsappMessage({
          order: { ...order, status: order.status },
          to: user.phoneNumber,
        });
      }
    }
    console.log({ orders });
  }

  private async calculateBusinessDays(creationDate: number): Promise<number> {
    const startDate = moment.default(creationDate).startOf('day');
    const endDate = moment.default().startOf('day');
    let businessDays = 0;

    // Get all holidays for the relevant years
    const startYear = startDate.year();
    const endYear = endDate.year();
    const holidayDates = new Set<string>();

    // Get holidays for each year in the range
    for (let year = startYear; year <= endYear; year++) {
      const yearHolidays = await this.holidaysService.getIsraeliHolidays(year);
      yearHolidays.forEach((holiday) => holidayDates.add(holiday.date));
    }

    const currentDate = startDate.clone();
    console.log('currentDate', currentDate);
    console.log('endDate', endDate);

    while (currentDate.isSameOrBefore(endDate)) {
      // Skip Fridays (5), Saturdays (6), and holidays
      const dayOfWeek = currentDate.day();
      const formattedDate = currentDate.format('YYYY-MM-DD');

      if (
        dayOfWeek !== 5 &&
        dayOfWeek !== 6 &&
        !holidayDates.has(formattedDate)
      ) {
        businessDays++;
      }

      currentDate.add(1, 'days');
    }

    return businessDays;
  }

  async getExpenses(user: string) {
    const expenses = await this.firestoreService.getExpenses(user);
    return expenses;
  }

  async getAllExpensesHistory(user: string) {
    const expenses = await this.firestoreService.getAllExpensesHistory(user);
    return expenses;
  }

  async getNotifications(userId: string) {
    const notifications = await this.firestoreService.getNotifications(userId);
    return { notifications };
  }
  async setNotificationsAsRead(userId: string) {
    return await this.firestoreService.setNotificationsAsRead(userId);
  }

  async clearOrderNotifications(orderId: string) {
    return await this.firestoreService.clearOrderNotifications(orderId);
  }
}
