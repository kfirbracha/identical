import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  WritableSignal,
  inject,
  signal,
} from '@angular/core';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { DashboardService } from '../../dashboard.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersComponent implements OnInit {
  private http = inject(HttpService);
  dashboardService = inject(DashboardService);
  orders: WritableSignal<any[]> = signal([]);
  ngOnInit(): void {
    this.http
      .post(httpRoutes.ORDERS_BY_STATUS, {
        status: this.dashboardService.status(),
      })
      .subscribe((res) => {
        console.log({ res });
        this.orders.set(res as any[]);
      });
  }
}
