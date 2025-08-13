import { Order } from '@bina-dent-workspace';
import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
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
  private readonly logger = new Logger(WhatsappService.name);
  private readonly apiUrl: string =
    // 'https://graph.facebook.com/v23.0/681859201681818/messages';
    'https://graph.facebook.com/v23.0/715640238301450/messages';
  private readonly apiKey: string =
    process.env.WHATSAPP_API_KEY ||
    // 'EAAJi6p0rHoQBO50J2jBUY9G95QZAPlfHwO07PLZAO2yy9yTUsuwoGMRLTvkpfrEXc3VHevmfTDvVIQ8OSFpveWjC3zFVGv3PR3Ot4sXEtCDtCXRG7G47MTg1gfgEYSVbPvwWPqt6pXYafTF8ZAYhMVmBlLaVRwNhZCb9vEBLpaPJX2uIxbZC60IVjQxREQnZBTVbS9LJAcEabZCDrrTWpRqs4rZAycBAY6rCUTPLyfTFrBAZD';
    // 'EAAJi6p0rHoQBPDSEHFR17q3KNCoaLJTyDlpHary5YM6wkwG3N5U4BGgI8ZA02xMpq8brX1H3Bi5UKIqNvzShkOujMlyXhlvNhWfHQRwySROrVALlkWDFYiWVQ8f7lgh0naWSWGhtCEYt3XwvmimU6CbtvbGX5mbSr7i04p5PNQ1l6f423NWeRdGLxqxlsz7vkcM7wvT2YbRnZB9yFK5peB2fTf98ReKZCbsj2wOCjTPVYUUtRmUq58J1jIszwZDZD';
    'EAAJi6p0rHoQBPLwZBCY4RkNPSlEjqCgE5rVg2kgREPFXHsU3yQGEq7X9fwabfXWVKk8ZA2k7IIuZA0Gk6CH5IHBK4BTZC4WR0WGaubQxG7Y9FmPjs0gMcnWE1KSnlxKjlVkYpytNLg8pmOodEnyfYG6ZAnaEedHmEOZBMhrVp6TEsmgAnA5KXnbv7nZCOBOFQOZAhQZDZD';

  constructor(
    private httpService: HttpService,
    private holidaysService: HolidaysService
  ) {
    // Validate API key on service initialization
    this.validateApiKey();
  }

  private validateApiKey(): void {
    if (!this.apiKey || this.apiKey === '') {
      this.logger.error(
        'WhatsApp API key is not configured. Please set WHATSAPP_API_KEY environment variable.'
      );
      throw new Error('WhatsApp API key is not configured');
    }

    if (!this.apiKey.startsWith('EAA')) {
      this.logger.error(
        'Invalid WhatsApp API key format. Key should start with "EAA"'
      );
      throw new Error('Invalid WhatsApp API key format');
    }
  }

  async sendMessage(to: string, order?: Order): Promise<any> {
    try {
      // Validate phone number format
      const formattedPhone = this.formatPhoneNumber(to);

      const headers = {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      };

      const data = {
        messaging_product: 'whatsapp',
        to: formattedPhone,
        type: 'text',
        text: {
          body: 'test',
        },
      };

      this.logger.log(`Sending WhatsApp message to ${formattedPhone}`);

      const response = await firstValueFrom(
        this.httpService.post(this.apiUrl, data, { headers })
      );

      this.logger.log('WhatsApp message sent successfully');
      return response.data;
    } catch (error) {
      this.handleWhatsAppError(error);
      return { success: false, error: error.message };
    }
  }

  private formatPhoneNumber(phone: string): string {
    // Remove all non-digit characters
    let cleaned = phone.replace(/\D/g, '');

    // If it starts with 0, replace with 972 (Israel country code)
    if (cleaned.startsWith('0')) {
      cleaned = '972' + cleaned.substring(1);
    }

    // If it doesn't start with country code, assume it's Israeli and add 972
    if (!cleaned.startsWith('972')) {
      cleaned = '972' + cleaned;
    }

    return cleaned;
  }

  private handleWhatsAppError(error: any): void {
    if (error.response?.data) {
      const errorData = error.response.data;

      switch (errorData.error?.code) {
        case 133010:
          this.logger.error(
            'WhatsApp account is not registered. Please verify your WhatsApp Business API setup.'
          );
          this.logger.error('Error details:', errorData.error);
          break;
        case 100:
          this.logger.error(
            'Invalid access token. Please check your WhatsApp API key.'
          );
          break;
        case 131:
          this.logger.error('Invalid phone number format.');
          break;
        case 132:
          this.logger.error('Phone number is not registered with WhatsApp.');
          break;
        default:
          this.logger.error('WhatsApp API error:', errorData.error);
      }
    } else {
      this.logger.error(
        'Network error when sending WhatsApp message:',
        error.message
      );
    }
  }

  // Test method to verify API connection
  async testConnection(): Promise<boolean> {
    try {
      const headers = {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      };

      // Try to get account info to test connection
      const response = await firstValueFrom(
        this.httpService.get(
          'https://graph.facebook.com/v23.0/681859201681818',
          { headers }
        )
      );

      this.logger.log('WhatsApp API connection test successful');
      return true;
    } catch (error) {
      this.handleWhatsAppError(error);
      return false;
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
