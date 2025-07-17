import { CommonModule, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import {
  MatDatepicker,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { Order, OrderPaymentStatusToHebrew, User } from '@bina-dent-workspace';
import moment, { Moment } from 'moment';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';

enum paymentStatus {
  COMPLETED = 'completed',
  LATE = 'late',
  PAID_PARTIALLY = 'paidPartially',
  PENDING = 'pending',
}
@Component({
  selector: 'app-orders-status',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatProgressBarModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    ReactiveFormsModule,
  ],
  templateUrl: './orders-status.component.html',
  styleUrl: './orders-status.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DatePipe],
})
export class OrdersStatusComponent implements OnInit {
  private http = inject(HttpService);
  private authService = inject(AuthService);
  private user: User = this.authService.user() as User;
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  private datePipe = inject(DatePipe);
  ordersPaymentStatus: { [key: string]: any } = {
    completed: 0,
    late: 0,
    paidPartially: 0,
    pending: 0,
  };

  orderStatus = Object.keys(OrderPaymentStatusToHebrew).reduce((accu, key) => {
    accu[key] =
      OrderPaymentStatusToHebrew[
        key as keyof typeof OrderPaymentStatusToHebrew
      ];

    return accu;
  }, {} as { [key: string]: any });

  orders = signal<Order[]>([]);
  dataSource = new MatTableDataSource();
  date = new FormControl();

  columnDisplay = [
    'ticket',
    'status',
    'paymentStatus',
    'creationDate',
    'orderTotalPrice',
    'שם הפציינט',
  ];

  paymentsSums = {
    [paymentStatus.COMPLETED]: 0,
    [paymentStatus.PENDING]: 0,
    [paymentStatus.LATE]: 0,
    [paymentStatus.PAID_PARTIALLY]: 0,
  };
  ngOnInit(): void {
    const ctrlValue = moment();
    this.date.setValue(ctrlValue);
    // Listen for changes to the date control and reload/filter data
    this.date.valueChanges.subscribe((newDate) => {
      this.onDateChange(newDate);
    });
    this.loadData();
  }

  /**
   * Called when the user changes the date (month/year) in the datepicker.
   * Reloads or filters the data accordingly.
   */
  onDateChange(newDate: Moment) {
    // Option 1: Reload from backend (current behavior)
    // this.loadData();
    // Option 2: If you want to filter already-fetched orders, use filterByDate(newDate) instead
    this.filterByDate(newDate);
  }

  /**
   * Filters the orders by the selected month and year (frontend filtering).
   * Call this if you want to filter already-fetched orders instead of reloading from backend.
   */
  filterByDate(selectedDate: Moment) {
    if (!selectedDate) {
      this.dataSource.data = this.orders();
      return;
    }
    const selectedMonth = selectedDate.month();
    const selectedYear = selectedDate.year();
    this.dataSource.data = this.orders().filter((order: any) => {
      const orderDate = moment(order.creationDate);
      return (
        orderDate.month() === selectedMonth && orderDate.year() === selectedYear
      );
    });
  }

  async loadData() {
    const month = this.date.value ? this.date.value.month() + 1 : undefined;
    const year = this.date.value ? this.date.value.year() : undefined;
    this.http
      .post<
        { id?: string | null; month?: number; year?: number },
        { [key: string]: Order[] }
      >(httpRoutes.FETCH_ORDERS, {
        id: this.user.role === 'admin' ? null : this.user.id,
        month,
        year,
      })
      .subscribe((res: { [key: string]: Order[] }) => {
        this.orders.set(
          Object.keys(res).reduce((accu, key) => {
            if (!accu) {
              accu = [];
            } else {
              accu.push(...res[key]);
            }
            return accu;
          }, [] as Order[])
        );
        this.dataSource.data = this.orders();
        this.ordersPaymentStatus['completed'] = this.orders().filter(
          (order) => {
            if (order.paymentStatus === 'completed') {
              this.paymentsSums[paymentStatus.COMPLETED] =
                this.paymentsSums[paymentStatus.COMPLETED] +
                order.orderTotalPrice;
              return true;
            }
            return false;
          }
        ).length;

        this.ordersPaymentStatus['pending'] = this.orders().filter((order) => {
          if (order.paymentStatus === 'pending') {
            this.paymentsSums[paymentStatus.PENDING] =
              this.paymentsSums[paymentStatus.PENDING] + order.orderTotalPrice;
            return true;
          }
          return false;
        }).length;

        this.ordersPaymentStatus['late'] = this.orders().filter((order) => {
          if (order.paymentStatus === 'late') {
            this.paymentsSums[paymentStatus.LATE] =
              this.paymentsSums[paymentStatus.LATE] + order.orderTotalPrice;
            return true;
          }
          return false;
        }).length;

        this.ordersPaymentStatus['paidPartially'] = this.orders().filter(
          (order) => {
            if (order.paymentStatus === 'paidPartially') {
              this.paymentsSums[paymentStatus.PAID_PARTIALLY] =
                this.paymentsSums[paymentStatus.PAID_PARTIALLY] +
                order.orderTotalPrice;
              return true;
            }
            return false;
          }
        ).length;

        this.cdr.markForCheck();
      });
  }

  setMonthAndYear(
    normalizedMonthAndYear: Moment | Date,
    datepicker: MatDatepicker<Moment>
  ) {
    // Ensure normalizedMonthAndYear is a Moment object
    const momentMonthAndYear = moment.isMoment(normalizedMonthAndYear)
      ? normalizedMonthAndYear
      : moment(normalizedMonthAndYear);

    const ctrlValue = this.date.value ?? moment();
    ctrlValue.month(momentMonthAndYear.month());
    ctrlValue.year(momentMonthAndYear.year());
    this.date.setValue(ctrlValue);
    datepicker.close();
    // Optionally, reload or filter data here
    this.onDateChange(ctrlValue);
  }

  getPercentage(value: number): number {
    const percentageValue = value / this.dataSource.data.length;
    return isNaN(percentageValue)
      ? 0
      : +((value / this.dataSource.data.length) * 100).toFixed(2);
  }

  navigateToOrder(id: string) {
    this.router.navigate(['dashboard/ticket', id]);
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();

    this.dataSource.filterPredicate = (data: any, filter: string) => {
      const ticketMatch =
        Object.keys(data).findIndex((key) => {
          return data[key]
            ? data[key].toString().toLowerCase().includes(filter)
            : false;
        }) !== -1;
      let dateMatch = this.datePipe
        .transform(data.creationDate, 'dd/MM/yyyy')
        ?.includes(filter);
      if (dateMatch === undefined) {
        dateMatch = false;
      }
      return ticketMatch || dateMatch;
    };

    this.dataSource.filter = filterValue;
  }

  onStatusClick(status: string) {
    console.log({ status });
    console.log(
      this.orders().filter((order) => order.paymentStatus === status)
    );
    this.router.navigate(['dashboard/orders/status/' + status]);
  }
}
