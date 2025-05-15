import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import * as moment from 'moment';
import { firstValueFrom } from 'rxjs';
import { Order } from '../../../../../../libs/src/interfaces/order.interface';
import { HolidaysService } from '../../api/holidays/holidays.service';

enum TemplateName {
  ORDER_OPENED = 'order_opened',
  ORDER_PENDING = 'order_pending',
  ORDER_IN_PROCESS = 'order_in_process',
  ORDER_COMPLETED = 'order_completed',
  ORDER_CANCELLED = 'order_cancelled',
}

@Injectable()
export class WhatsappService {
  private readonly apiUrl: string =
    'https://graph.facebook/v20.0/{PHONE_NUMBER_ID}/messages';
  private readonly apiKey: string = 'my-api-key-here';

  constructor(
    private httpService: HttpService,
    private holidaysService: HolidaysService
  ) {}

  async sendMessage(to: string, message: string, order: Order): Promise<any> {
    const templateName = await this.getTemplate(order);
    const template = await this.getMessage(templateName, order);
    const headers = {
      Authorization: this.apiKey,
      'Content-Type': 'application/json',
    };
    const data = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: {
        body: template,
      },
    };
    return (
      await firstValueFrom(
        this.httpService.post(this.apiUrl, data, { headers })
      )
    ).data;
  }

  async getJewishBusinessDaysSinceCreation(order: Order): Promise<number> {
    const startDate = moment.default(order.creationDate).startOf('day');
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

  private async getTemplate(order: Order) {
    const timeFromOrder = await this.getJewishBusinessDaysSinceCreation(order);

    if (timeFromOrder <= 2) {
      return TemplateName.ORDER_OPENED;
    } else if (timeFromOrder <= 4) {
      return TemplateName.ORDER_PENDING;
    } else if (timeFromOrder <= 6) {
      return TemplateName.ORDER_IN_PROCESS;
    } else if (timeFromOrder <= 10) {
      return TemplateName.ORDER_COMPLETED;
    }
  }

  private async getMessage(templateName?: TemplateName, order?: Order) {
    switch (templateName) {
      case TemplateName.ORDER_OPENED:
        return `הזמנה חדשה מס׳ #${order?.order} נפתחה בתאריך ${moment
          .default(order?.creationDate)
          .format('DD/MM/YYYY')}`;
      case TemplateName.ORDER_PENDING:
        return `הזמנה חדשה מס׳ #${order?.order} נראתה ע״י הצוות בתאריך${moment
          .default(order?.creationDate)
          .format('DD/MM/YYYY')}`;
      case TemplateName.ORDER_IN_PROCESS:
        return `הזמנה חדשה מס׳ #${order?.order} בטיפול בתאריך${moment
          .default(order?.creationDate)
          .format('DD/MM/YYYY')}`;
      case TemplateName.ORDER_COMPLETED:
        return `הזמנה חדשה מס׳ #${order?.order} השולמה בתאריך ${moment
          .default(order?.creationDate)
          .format('DD/MM/YYYY')}`;
    }
  }
}
