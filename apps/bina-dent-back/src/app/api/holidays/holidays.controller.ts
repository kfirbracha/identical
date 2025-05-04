import { Controller, Get, Query } from '@nestjs/common';
import { HolidaysService } from './holidays.service';

@Controller('api/holidays')
export class HolidaysController {
  constructor(private readonly holidaysService: HolidaysService) {}

  @Get('israeli')
  async getIsraeliHolidays(@Query('year') yearParam: string) {
    const year = yearParam ? parseInt(yearParam, 10) : new Date().getFullYear();
    return this.holidaysService.getIsraeliHolidays(year);
  }

  @Get('israeli-with-weekends')
  async getIsraeliHolidaysWithWeekends(@Query('year') yearParam: string) {
    const year = yearParam ? parseInt(yearParam, 10) : new Date().getFullYear();

    // Get Jewish and national holidays
    const holidays = await this.holidaysService.getIsraeliHolidays(year);

    // Add all Fridays and Saturdays in the year
    const allDaysOff = [...holidays];

    const startDate = new Date(year, 0, 1); // January 1st
    const endDate = new Date(year, 11, 31); // December 31st

    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      // In Israel, the weekend is Friday (5) and Saturday (6)
      if (currentDate.getDay() === 5 || currentDate.getDay() === 6) {
        const dateStr = this.formatDate(currentDate);

        // Only add if not already a holiday
        if (!holidays.some((h) => h.date === dateStr)) {
          allDaysOff.push({
            name: currentDate.getDay() === 5 ? 'Friday' : 'Shabbat',
            date: dateStr,
            description: 'Weekend',
          });
        }
      }

      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Sort by date
    allDaysOff.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    return allDaysOff;
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
