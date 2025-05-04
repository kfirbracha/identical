import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  WritableSignal,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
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
declare const paypal: any;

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
    FormsModule,
    MatInputModule,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private http = inject(HttpService);
  private authService = inject(AuthService);
  private dashboardService = inject(DashboardService);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private localStorageService = inject(LocalstorageService);
  public user = this.authService.user() as User;
  public allCards = signal<any[]>([]);
  paypalPaymentWindow = signal(false);
  isPayDisabled = signal(false);
  paypalPayAmount = 0;

  onPayWithPaypal() {
    this.isPayDisabled.set(true);
    paypal
      .Buttons({
        createOrder: (data: any, actions: any) => {
          return actions.order.create({
            purchase_units: [
              {
                amount: {
                  value: this.paypalPayAmount.toString(), // Set your amount
                },
              },
            ],
          });
        },
        onApprove: (data: any, actions: any) => {
          return actions.order.capture().then((details: any) => {
            this.isPayDisabled.set(false);
            this.paypalPaymentWindow.set(false);
            // this.updateBalance(details.amount);
            // alert('Transaction completed by ' + details.payer.name.given_name);
            console.log(details);
            console.log(details.purchase_units[0].amount.value);
            this.updateBalance(Number(details.purchase_units[0].amount.value));
          });
        },
        onError: (err: any) => {
          console.error('PayPal Checkout error:', err);
        },
      })
      .render('#paypal-button-container');
  }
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
  handleCardClick(key?: string) {
    this.dashboardService.status.set(key);
    if (key) {
      this.localStorageService.setOrderType(key);
    }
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
          opened: any[];
          completed: any[];
          pending: any[];
          inProgress: any[];
          delayed: any[];
          [key: string]: any[];
        }
      >(httpRoutes.FETCH_ORDERS, {
        id: user.role === 'admin' ? null : user.id,
        // status,
        month,
        year,
      })
      .subscribe((res) => {
        this.cards.set({ ...this.cards(), ...res });
        console.log({ res });

        this.allCards.set(
          Object.keys(res).reduce((acc: any[], key: string) => {
            return [...acc, ...res[key]];
          }, [])
        );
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
  handlePayPalPayment() {
    this.paypalPaymentWindow.set(true);
    // this.isPayDisabled.set(true);
    // Logic to open PayPal payment window
  }

  updateBalance(amount: number) {
    this.http
      .post(httpRoutes.ADD_BALANCE, {
        amount,
      })
      .subscribe((res) => {
        console.log(res);
      });
  }
}
