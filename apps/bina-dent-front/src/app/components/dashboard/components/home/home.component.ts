import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  WritableSignal,
  inject,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '@bina-dent-workspace';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { DashboardService } from '../../dashboard.service';
import { OrdersQuickViewComponent } from '../orders-quick-view/orders-quick-view.component';
import { LocalstorageService } from './../../../../shared/services/localstorage/localstorage.service';

interface Cards {
  [key: string]: any;
}
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatCardModule,
    MatButtonModule,
    OrdersQuickViewComponent,
    MatIconModule,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  http = inject(HttpService);
  authService = inject(AuthService);
  dashboardService = inject(DashboardService);
  router = inject(Router);
  activatedRoute = inject(ActivatedRoute);
  localStorageService = inject(LocalstorageService);
  public user = this.authService.user() as User;
  ngOnInit(): void {
    this.getOrdersByDate();
  }
  cards: WritableSignal<Cards> = signal({
    opened: [],
    completed: [],
    pending: [],
    inProgress: [],
    delayed: [],
  });

  getObjectKeys() {
    return Object.keys(this.cards());
  }
  handleCardClick(key: string) {
    this.dashboardService.status.set(key);
    this.localStorageService.setOrderType(key);
    this.router.navigate(['orders'], {
      relativeTo: this.activatedRoute,
    });
  }

  handleNewOrderClick() {
    this.router.navigate(['create-order'], {
      relativeTo: this.activatedRoute,
    });
  }

  getOrdersByDate(month?: string, year?: string, status = 'pending') {
    const user = this.authService.user() as User;
    this.http
      .post<
        {
          id: string | null;
          month?: string;
          year?: string;
          //  status: string
        },
        {
          opened: [];
          completed: [];
          pending: [];
          inProgress: [];
          delayed: [];
        }
      >(httpRoutes.FETCH_ORDERS, {
        id: user.role === 'admin' ? null : user.id,
        // status,
        month,
        year,
      })
      .subscribe((res) => {
        this.cards.set({ ...this.cards(), ...res });
      });
  }

  handleNewClient() {
    this.router.navigate(['create-user'], {
      relativeTo: this.activatedRoute,
    });
  }

  handlerPricingClick() {
    this.router.navigate(['inventory'], {
      relativeTo: this.activatedRoute,
    });
  }
}
