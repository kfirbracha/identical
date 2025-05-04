import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { httpRoutes } from '../../http/http.routes';
import { HttpService } from '../../http/http.service';

@Injectable({
  providedIn: 'root',
})
export class DeliveryDateService {
  private israeliHolidays: string[] = [];
  private holidaysLoaded = new BehaviorSubject<boolean>(false);

  constructor(private httpService: HttpService) {
    this.loadIsraeliHolidays();
  }

  get holidaysLoaded$(): Observable<boolean> {
    return this.holidaysLoaded.asObservable();
  }

  private loadIsraeliHolidays() {
    const currentYear = new Date().getFullYear();

    // Get holidays including weekends for current year and next year
    this.httpService
      .get(httpRoutes.ISRAELI_HOLIDAYS_WITH_WEEKENDS + `?year=${currentYear}`)
      .subscribe(
        (holidays) => {
          // Store the date strings directly
          this.israeliHolidays = (holidays as any).map((h: any) => h.date);

          // Also load next year's holidays for end-of-year orders
          this.httpService
            .get(
              httpRoutes.ISRAELI_HOLIDAYS_WITH_WEEKENDS +
                `?year=${currentYear + 1}`
            )
            .subscribe(
              (nextYearHolidays) => {
                this.israeliHolidays = [
                  ...this.israeliHolidays,
                  ...(nextYearHolidays as any).map((h: any) => h.date),
                ];
                this.holidaysLoaded.next(true);
              },
              (error) => {
                console.error('Failed to load next year holidays', error);
                // Still mark as loaded so we can use the current year's holidays
                this.holidaysLoaded.next(true);
              }
            );
        },
        (error) => {
          console.error('Failed to load holidays', error);
          this.holidaysLoaded.next(true); // Mark as loaded even on error for graceful fallback
        }
      );
  }

  // Calculate expected delivery date (10 business days from creation date)
  calculateExpectedDeliveryDate(creationDate: string | number): Date {
    if (!creationDate) return new Date();

    try {
      // Convert to string if it's a number (timestamp)
      const dateValue =
        typeof creationDate === 'number'
          ? new Date(creationDate)
          : new Date(creationDate);

      // Validate the date
      if (isNaN(dateValue.getTime())) {
        console.error('Invalid creation date:', creationDate);
        return new Date(); // Return current date as fallback
      }

      let businessDaysToAdd = 10;
      const currentDate = new Date(dateValue);

      // Ensure we have holidays loaded for the relevant years
      const targetYear = dateValue.getFullYear();
      const nextYear = targetYear + 1;

      // Check if we need to load holidays for these years
      if (
        !this.hasHolidaysForYear(targetYear) ||
        !this.hasHolidaysForYear(nextYear)
      ) {
        // If we don't have holidays data yet, make a best effort calculation
        // by skipping weekends only
        let daysAdded = 0;

        while (daysAdded < businessDaysToAdd) {
          currentDate.setDate(currentDate.getDate() + 1);

          // Skip weekends (Friday and Saturday in Israel)
          if (currentDate.getDay() !== 5 && currentDate.getDay() !== 6) {
            daysAdded++;
          }
        }

        return currentDate;
      }

      // Full calculation with holidays
      while (businessDaysToAdd > 0) {
        currentDate.setDate(currentDate.getDate() + 1);

        // Check if the current date is a non-working day
        if (this.isNonWorkingDay(currentDate)) {
          continue;
        }

        businessDaysToAdd--;
      }

      return currentDate;
    } catch (error) {
      console.error('Error in calculateExpectedDeliveryDate:', error);
      return new Date(); // Return current date as fallback
    }
  }

  // Helper method to check if we have holidays for a specific year
  hasHolidaysForYear(year: number): boolean {
    return this.israeliHolidays.some((dateStr) => {
      // Extract the year from the date string (format: YYYY-MM-DD)
      const dateYear = parseInt(dateStr.split('-')[0], 10);
      return dateYear === year;
    });
  }

  // Helper method to check if a date is a non-working day (weekend or holiday)
  isNonWorkingDay(date: Date): boolean {
    return (
      date.getDay() === 5 ||
      date.getDay() === 6 ||
      this.israeliHolidays.includes(this.formatDateForComparison(date))
    );
  }

  // Format a date as YYYY-MM-DD for comparison
  formatDateForComparison(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Format the delivery date with improved options
  formatDeliveryDate(date: Date): string {
    // Format as dd/mm/yyyy
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;

    // Alternatively, if you want to use toLocaleDateString with specific format:
    // return date.toLocaleDateString('he-IL', {
    //   day: '2-digit',
    //   month: '2-digit',
    //   year: 'numeric',
    //   timeZone: 'Asia/Jerusalem'
    // });
  }

  // Get formatted expected delivery date with context
  getExpectedDeliveryDate(
    creationDate: string | number,
    status: string
  ): string {
    if (status === 'completed') {
      return 'הזמנה הושלמה וסופקה';
    }
    if (!creationDate) {
      return 'לא צוין תאריך יצירה';
    }

    try {
      const deliveryDate = this.calculateExpectedDeliveryDate(creationDate);

      // Format the base date
      const formattedDate = this.formatDeliveryDate(deliveryDate);

      // Calculate days from now to expected delivery
      const today = new Date();
      const daysRemaining = Math.ceil(
        (deliveryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Add helpful context based on the delivery timeline
      if (daysRemaining < 0) {
        return `${formattedDate} (באיחור של ${Math.abs(daysRemaining)} ימים)`;
      } else if (daysRemaining === 0) {
        return `${formattedDate} (היום)`;
      } else if (daysRemaining === 1) {
        return `${formattedDate} (מחר)`;
      } else if (daysRemaining <= 3) {
        return `${formattedDate} (בקרוב: ${daysRemaining} ימים)`;
      } else {
        return formattedDate;
      }
    } catch (error) {
      console.error('Error calculating expected delivery date', error);
      return 'שגיאה בחישוב תאריך';
    }
  }

  // Determine the CSS class for the delivery date
  getDeliveryDateClass(creationDate: string | number, status: string): string {
    if (!creationDate) return '';
    if (status === 'completed') {
      return 'delivery-on-time';
    }

    const deliveryDate = this.calculateExpectedDeliveryDate(creationDate);
    const today = new Date();
    const daysRemaining = Math.ceil(
      (deliveryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysRemaining < 0) {
      return 'delivery-overdue'; // Red for overdue
    } else if (daysRemaining <= 3) {
      return 'delivery-soon'; // Orange for upcoming soon
    } else {
      return 'delivery-on-time'; // Green for on track
    }
  }
}
