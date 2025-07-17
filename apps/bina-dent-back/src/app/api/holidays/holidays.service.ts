import { Injectable } from '@nestjs/common';

// Interface for holiday data
export interface Holiday {
  name: string;
  date: string;
  description?: string;
}

@Injectable()
export class HolidaysService {
  /**
   * Get Israeli holidays for a specific year
   * @param year The year to get holidays for
   * @returns Array of holiday objects with name, date and description
   */
  async getIsraeliHolidays(year: number): Promise<Holiday[]> {
    const holidays: Holiday[] = [];

    // Add Jewish holidays
    this.addJewishHolidays(holidays, year);

    // Add Israeli national holidays
    this.addIsraeliNationalHolidays(holidays, year);

    // Sort holidays by date
    holidays.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    return holidays;
  }

  /**
   * Add Jewish holidays
   */
  private addJewishHolidays(holidays: Holiday[], year: number): void {
    // Rosh Hashanah (Jewish New Year) - 1st of Tishrei
    holidays.push({
      name: 'Rosh Hashanah (Jewish New Year)',
      date: this.getHebrewDate(year, 7, 1), // Tishrei
      description: 'Jewish New Year',
    });

    // Yom Kippur - 10th of Tishrei
    holidays.push({
      name: 'Yom Kippur (Day of Atonement)',
      date: this.getHebrewDate(year, 7, 10), // Tishrei
      description: 'Day of Atonement',
    });

    // Sukkot - 15th of Tishrei
    holidays.push({
      name: 'Sukkot (Feast of Tabernacles)',
      date: this.getHebrewDate(year, 7, 15), // Tishrei
      description: 'Feast of Tabernacles',
    });

    // Simchat Torah - 22nd of Tishrei
    holidays.push({
      name: 'Simchat Torah',
      date: this.getHebrewDate(year, 7, 22), // Tishrei
      description: 'Celebration of the Torah',
    });

    // Hanukkah - 25th of Kislev
    holidays.push({
      name: 'Hanukkah (Festival of Lights)',
      date: this.getHebrewDate(year, 9, 25), // Kislev
      description: 'Festival of Lights',
    });

    // Purim - 14th of Adar
    holidays.push({
      name: 'Purim',
      date: this.getHebrewDate(year, 12, 14), // Adar
      description: 'Feast of Lots',
    });

    // Passover - 15th of Nisan
    holidays.push({
      name: 'Pesach (Passover)',
      date: this.getHebrewDate(year, 1, 15), // Nisan
      description: 'Passover',
    });

    // Shavuot - 6th of Sivan
    holidays.push({
      name: 'Shavuot (Feast of Weeks)',
      date: this.getHebrewDate(year, 3, 6), // Sivan
      description: 'Feast of Weeks',
    });
  }

  /**
   * Add Israeli national holidays
   */
  private addIsraeliNationalHolidays(holidays: Holiday[], year: number): void {
    // Independence Day (Yom Ha'atzmaut) - 5th of Iyar
    holidays.push({
      name: "Yom Ha'atzmaut (Independence Day)",
      date: this.getHebrewDate(year, 2, 5), // Iyar
      description: 'Israeli Independence Day',
    });

    // Memorial Day (Yom Hazikaron) - 4th of Iyar
    holidays.push({
      name: 'Yom Hazikaron (Memorial Day)',
      date: this.getHebrewDate(year, 2, 4), // Iyar
      description: 'Israeli Memorial Day',
    });

    // Holocaust Remembrance Day (Yom HaShoah) - 27th of Nisan
    holidays.push({
      name: 'Yom HaShoah (Holocaust Remembrance Day)',
      date: this.getHebrewDate(year, 1, 27), // Nisan
      description: 'Holocaust Remembrance Day',
    });
  }

  /**
   * Convert Hebrew date to Gregorian date
   * This is a simplified version that uses fixed offsets for demonstration
   * In a production environment, you would want to use a proper Hebrew calendar conversion
   */
  private getHebrewDate(year: number, month: number, day: number): string {
    // Simplified mapping of Hebrew months to Gregorian months
    const monthMapping: { [key: number]: number } = {
      1: 3, // Nisan -> March
      2: 4, // Iyar -> April
      3: 5, // Sivan -> May
      4: 6, // Tammuz -> June
      5: 7, // Av -> July
      6: 8, // Elul -> August
      7: 9, // Tishrei -> September
      8: 10, // Cheshvan -> October
      9: 11, // Kislev -> November
      10: 12, // Tevet -> December
      11: 1, // Shevat -> January
      12: 2, // Adar -> February
    };

    // Get the corresponding Gregorian month
    const gregMonth = monthMapping[month] || 1;

    // Create a date object
    const date = new Date(year, gregMonth - 1, day);

    // Format the date as YYYY-MM-DD
    return this.formatDate(date);
  }

  /**
   * Format a Date object to YYYY-MM-DD format
   */
  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
