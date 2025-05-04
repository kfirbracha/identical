import { Injectable } from '@nestjs/common';

// Interface for holiday data
export interface Holiday {
  name: string;
  date: string;
  description?: string;
}

@Injectable()
export class HolidaysService {
  private flags: any;
  private HebrewCalendar: any;
  private Location: any;
  private moduleLoaded = false;

  private async loadModule() {
    if (!this.moduleLoaded) {
      const hebcal = await import('@hebcal/core');
      this.flags = hebcal.flags;
      this.HebrewCalendar = hebcal.HebrewCalendar;
      this.Location = hebcal.Location;
      this.moduleLoaded = true;
    }
  }

  /**
   * Get Israeli holidays for a specific year
   * @param year The year to get holidays for
   * @returns Array of holiday objects with name, date and description
   */
  async getIsraeliHolidays(year: number): Promise<Holiday[]> {
    await this.loadModule();
    const holidays: Holiday[] = [];

    // Get Jewish holidays using Hebcal
    await this.addJewishHolidays(holidays, year);

    // Add Israeli national holidays
    await this.addIsraeliNationalHolidays(holidays, year);

    // Sort holidays by date
    holidays.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    return holidays;
  }

  /**
   * Add Israeli national holidays not directly tied to the Jewish calendar
   */
  private async addIsraeliNationalHolidays(
    holidays: Holiday[],
    year: number
  ): Promise<void> {
    // Try to get more accurate dates for national holidays that follow the Hebrew calendar
    try {
      // Independence Day (Yom Ha'atzmaut) - 5th of Iyar in the Hebrew calendar
      // Unless that would be Shabbat, in which case it's moved to 4th or 6th of Iyar
      const independenceDay = await this.getHebrewDateBasedHoliday(
        year,
        'independence'
      );
      if (independenceDay) {
        holidays.push({
          name: "Yom Ha'atzmaut (Independence Day)",
          date: this.formatDate(independenceDay),
          description: 'Israeli Independence Day',
        });
      }

      // Memorial Day (Yom Hazikaron) - day before Independence Day
      const memorialDay = await this.getHebrewDateBasedHoliday(
        year,
        'memorial'
      );
      if (memorialDay) {
        holidays.push({
          name: 'Yom Hazikaron (Memorial Day)',
          date: this.formatDate(memorialDay),
          description: 'Israeli Memorial Day',
        });
      }

      // Holocaust Remembrance Day (Yom HaShoah) - 27th of Nisan
      // Unless that would be Friday, in which case it's moved to Thursday
      const holocaustDay = await this.getHebrewDateBasedHoliday(
        year,
        'holocaust'
      );
      if (holocaustDay) {
        holidays.push({
          name: 'Yom HaShoah (Holocaust Remembrance Day)',
          date: this.formatDate(holocaustDay),
          description: 'Holocaust Remembrance Day',
        });
      }
    } catch (error) {
      console.error('Error calculating national holidays', error);
      // Fallback to approximate dates if calculation fails
      holidays.push({
        name: "Yom Ha'atzmaut (Independence Day)",
        date: `${year}-05-14`,
        description: 'Israeli Independence Day',
      });
      holidays.push({
        name: 'Yom Hazikaron (Memorial Day)',
        date: `${year}-05-13`,
        description: 'Israeli Memorial Day',
      });
      holidays.push({
        name: 'Yom HaShoah (Holocaust Remembrance Day)',
        date: `${year}-04-18`,
        description: 'Holocaust Remembrance Day',
      });
    }
  }

  /**
   * Add Jewish holidays using the Hebcal library
   * @param holidays Array to add holidays to
   * @param year Civil year to get holidays for
   */
  private async addJewishHolidays(
    holidays: Holiday[],
    year: number
  ): Promise<void> {
    await this.loadModule();
    try {
      // Create options for Hebcal
      const options = {
        year: year,
        isHebrewYear: false, // Using Gregorian year
        month: undefined, // Get holidays for all months - use undefined instead of null
        sedrot: false, // Don't include Torah portions
        candlelighting: false, // Don't include candle lighting times
        location: this.Location.lookup('Jerusalem'), // Use Jerusalem for Israel
        il: true, // Use Israeli holiday schedule (affects some holidays)
        yomKippurKatan: false,
        omer: false,
        molad: false,
        ashkenazi: false, // Use standard pronunciation
      };

      // Get events from Hebcal
      const events = this.HebrewCalendar.calendar(options);

      // Filter for holidays and convert to our format
      for (const ev of events) {
        // Check if it's a holiday
        if (
          ev.getFlags() & this.flags.CHAG ||
          ev.getFlags() & this.flags.YOM_TOV_ENDS ||
          ev.getFlags() & this.flags.MAJOR_FAST
        ) {
          const date = ev.getDate().greg();

          // Skip Shabbat as a separate holiday since it's a weekly occurrence
          if (ev.getDesc() === 'Shabbat') continue;

          holidays.push({
            name: ev.render(),
            date: this.formatDate(date),
            description: ev.getDesc(),
          });
        }
      }
    } catch (error) {
      console.error('Error calculating Jewish holidays', error);
      // Fallback to basic holidays if calculation fails
      this.addBasicJewishHolidays(holidays, year);
    }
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

  /**
   * Get a specific Israeli holiday that's based on the Hebrew calendar
   */
  private async getHebrewDateBasedHoliday(
    year: number,
    holidayType: string
  ): Promise<Date | null> {
    await this.loadModule();
    try {
      const events = this.HebrewCalendar.calendar({
        year: year,
        isHebrewYear: false,
        il: true, // Use Israeli holiday schedule
      });

      let targetEvent = null;

      for (const ev of events) {
        // Find the specific holiday
        if (
          holidayType === 'independence' &&
          ev.getDesc() === "Yom HaAtzma'ut"
        ) {
          targetEvent = ev;
          break;
        } else if (
          holidayType === 'memorial' &&
          ev.getDesc() === 'Yom HaZikaron'
        ) {
          targetEvent = ev;
          break;
        } else if (
          holidayType === 'holocaust' &&
          ev.getDesc() === 'Yom HaShoah'
        ) {
          targetEvent = ev;
          break;
        }
      }

      if (targetEvent) {
        return targetEvent.getDate().greg();
      }

      return null;
    } catch (error) {
      console.error(`Error calculating ${holidayType} day`, error);
      return null;
    }
  }

  /**
   * Fallback method for basic Jewish holidays if Hebcal fails
   */
  private addBasicJewishHolidays(holidays: Holiday[], year: number): void {
    // Rosh Hashanah (Jewish New Year) - typically September/October
    holidays.push({
      name: 'Rosh Hashanah (Jewish New Year)',
      date: `${year}-09-15`, // Approximate
      description: 'Jewish New Year',
    });

    // Yom Kippur - 10 days after Rosh Hashanah
    holidays.push({
      name: 'Yom Kippur (Day of Atonement)',
      date: `${year}-09-25`, // Approximate
      description: 'Day of Atonement',
    });

    // Sukkot
    holidays.push({
      name: 'Sukkot (Feast of Tabernacles)',
      date: `${year}-09-30`, // Approximate
      description: 'Feast of Tabernacles',
    });

    // Simchat Torah
    holidays.push({
      name: 'Simchat Torah',
      date: `${year}-10-09`, // Approximate
      description: 'Celebration of the Torah',
    });

    // Hanukkah
    holidays.push({
      name: 'Hanukkah (Festival of Lights)',
      date: `${year}-12-15`, // Approximate
      description: 'Festival of Lights',
    });

    // Purim
    holidays.push({
      name: 'Purim',
      date: `${year}-03-14`, // Approximate
      description: 'Feast of Lots',
    });

    // Passover
    holidays.push({
      name: 'Pesach (Passover)',
      date: `${year}-04-15`, // Approximate
      description: 'Passover',
    });

    // Shavuot
    holidays.push({
      name: 'Shavuot (Feast of Weeks)',
      date: `${year}-05-25`, // Approximate
      description: 'Feast of Weeks',
    });
  }
}
