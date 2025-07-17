declare module 'jewish-calendar' {
  export function getHolidaysForDateRange(
    startDate: Date,
    endDate: Date,
    location: {
      name: string;
      latitude: number;
      longitude: number;
      timezone: string;
      elevation: number;
    }
  ): Array<{
    name: string;
    date: Date;
    description: string;
    isHoliday: boolean;
  }>;

  export function getHebrewDate(year: number, month: number, day: number): Date;
}
