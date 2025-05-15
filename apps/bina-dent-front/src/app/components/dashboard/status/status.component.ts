import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import { Order, User } from '@bina-dent-workspace';
import { httpRoutes } from '../../../shared/http/http.routes';
import { HttpService } from '../../../shared/http/http.service';
import { AuthService } from '../../../shared/services/auth/auth.service';
import { DeliveryDateService } from '../../../shared/services/delivery-date/delivery-date.service';

@Component({
  selector: 'app-status',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatProgressBarModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
  ],
  templateUrl: './status.component.html',
  styleUrl: './status.component.scss',
})
export class StatusComponent implements OnInit {
  private orders = signal<Order[] | undefined>(undefined);
  private httpService = inject(HttpService);
  private user = inject(AuthService);
  private route = inject(ActivatedRoute);
  private deliveryDateService = inject(DeliveryDateService);
  private router = inject(Router);
  dataSource = new MatTableDataSource();
  columnDisplay = [
    'ticket',
    'status',
    'orderTotalPrice',
    'creationDate',
    'expected',
  ];

  ngOnInit(): void {
    this.httpService
      .post(httpRoutes.ORDERS_BY_STATUS, {
        status: this.route.snapshot.params['status'],
        id: (this.user.user() as User).id,
      })
      .subscribe((res) => {
        this.orders.set(res as Order[]);
        this.dataSource.data = this.orders() as Order[];
      });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  getDeliveryDateClass(creationDate: number, status: string): string {
    return this.deliveryDateService.getDeliveryDateClass(creationDate, status);
  }
  getDeliveryDateString(creationDate: number, status: string) {
    return this.deliveryDateService.getExpectedDeliveryDate(
      creationDate,
      status
    );
  }
  onNavigateToOrder(element: Order) {
    this.router.navigate(['dashboard/ticket/' + element.id]);
  }
}
