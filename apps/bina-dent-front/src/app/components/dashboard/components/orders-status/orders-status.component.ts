import { CommonModule, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { Order, OrderPaymentStatusToHebrew, User } from '@bina-dent-workspace';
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
    this.http
      .post<{ id?: string | null }, { [key: string]: Order[] }>(
        httpRoutes.FETCH_ORDERS,
        {
          id: this.user.role === 'admin' ? null : this.user.id,
        }
      )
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
