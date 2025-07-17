import { Order } from '@bina-dent-workspace';
import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import * as moment from 'moment';
import { firstValueFrom } from 'rxjs';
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
    'https://graph.facebook.com/v23.0/681859201681818/messages';
  private readonly apiKey: string =
    // 'EAAJi6p0rHoQBO50J2jBUY9G95QZAPlfHwO07PLZAO2yy9yTUsuwoGMRLTvkpfrEXc3VHevmfTDvVIQ8OSFpveWjC3zFVGv3PR3Ot4sXEtCDtCXRG7G47MTg1gfgEYSVbPvwWPqt6pXYafTF8ZAYhMVmBlLaVRwNhZCb9vEBLpaPJX2uIxbZC60IVjQxREQnZBTVbS9LJAcEabZCDrrTWpRqs4rZAycBAY6rCUTPLyfTFrBAZD';
    'EAAJi6p0rHoQBPDSEHFR17q3KNCoaLJTyDlpHary5YM6wkwG3N5U4BGgI8ZA02xMpq8brX1H3Bi5UKIqNvzShkOujMlyXhlvNhWfHQRwySROrVALlkWDFYiWVQ8f7lgh0naWSWGhtCEYt3XwvmimU6CbtvbGX5mbSr7i04p5PNQ1l6f423NWeRdGLxqxlsz7vkcM7wvT2YbRnZB9yFK5peB2fTf98ReKZCbsj2wOCjTPVYUUtRmUq58J1jIszwZDZD';

  constructor(
    private httpService: HttpService,
    private holidaysService: HolidaysService
  ) {}

  async sendMessage(
    to: string,
    order?: Order
    // order: Order
  ): Promise<any> {
    // const templateName = await this.getTemplate(order);
    // const template = await this.getMessage(templateName, order);
    const headers = {
      Authorization: `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    };
    const data = {
      messaging_product: 'whatsapp',
      // recipient_type: 'individual',
      to,
      type: 'text',
      text: {
        body: 'test',
        // body: template || 'test',
      },
    };
    try {
      return (
        await firstValueFrom(
          this.httpService.post(this.apiUrl, data, { headers })
        )
      ).data;
    } catch (error) {
      console.log(error.response.data);
      return error;
    }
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
