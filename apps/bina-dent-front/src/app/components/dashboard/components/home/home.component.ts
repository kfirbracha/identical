import { CommonModule } from '@angular/common';
import { HttpHeaders } from '@angular/common/http';
import {
  ChangeDetectorRef,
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
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '@bina-dent-workspace';
import { interval } from 'rxjs';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { DashboardService } from '../../dashboard.service';
import { OrdersQuickViewComponent } from '../orders-quick-view/orders-quick-view.component';
import { LocalstorageService } from './../../../../shared/services/localstorage/localstorage.service';
import { ExpensesDiagramComponent } from './expenses-diagram.component';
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
    MatProgressSpinnerModule,
    ExpensesDiagramComponent,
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
  private cdr = inject(ChangeDetectorRef);
  public user = this.authService.user() as User;
  public allCards = signal<any[]>([]);
  paypalPaymentWindow = signal(false);
  isPayDisabled = signal(false);
  paypalPayAmount = 0;
  paypalInfo = signal(false);
  maxBalance = 1000; // Set your "full" balance threshold
  userBalance = 0;
  BalancePercentege = 0;
  currentSeconds = 0;
  maxSeconds = 5;

  expenses = signal<number[]>([0, 0, 0, 0]);
  months = signal<string[]>(['', '', '', '']);
  unreadNotificationsCount = signal<number>(0);

  get balancePercentage(): number {
    return this.BalancePercentege;
    // return Math.min((this.userBalance / this.maxBalance) * 100, 100);
  }

  getBalancePercent() {
    const balance = this.user.balance || 0;
    // this.BalancePercentege = Math.min((balance / this.maxBalance) * 100, 100);
    this.userBalance = Math.floor(balance - this.BalancePercentege * 100);
  }

  onPayWithPaypal() {
    this.isPayDisabled.set(true);
    paypal
      .Buttons({
        createOrder: (data: any, actions: any) => {
          const basePrice = this.paypalPayAmount; // Your original price
          const fixedFee = 0.49;
          const percentageFee = 0.0349;
          const adjustedAmount = (
            (basePrice + fixedFee) /
            (1 - percentageFee)
          ).toFixed(2);

          return actions.order.create({
            purchase_units: [
              {
                amount: {
                  value: adjustedAmount, // Set your amount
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
    this.getExpenses();
    this.animateBalanceLoader();
    this.getUnreadNotificationsCount();

    // Mark home as loaded so next time we skip loader
    this.dashboardService.homeLoaded.set(true);
  }

  get skipLoaderHeader() {
    if (this.dashboardService.homeLoaded()) {
      return { headers: new HttpHeaders().set('Skip-Loader', 'true') };
    }
    return {};
  }

  animateBalanceLoader() {
    const balance = this.authService.currentSessionUserBalance() || 0;
    const lastChargeTotal = this.user.lastChargeTotal || this.user.balance || 1;
    console.log({ balance, userBalance: this.user.balance, lastChargeTotal });

    const targetPercentage = Math.min((balance / lastChargeTotal) * 100, 100);

    if (this.dashboardService.balanceAnimationShown()) {
      this.BalancePercentege = targetPercentage;
      this.userBalance = balance;
      return;
    }

    const duration = 5000; // 5 seconds
    const steps = 100;
    const intervalTime = duration / steps;
    let currentStep = 0;

    const percentageIncrement = targetPercentage / steps;
    const balanceIncrement = balance / steps;

    this.BalancePercentege = 0;
    this.userBalance = 0;

    const sub = interval(intervalTime).subscribe(() => {
      currentStep++;
      this.BalancePercentege = Math.min(
        percentageIncrement * currentStep,
        targetPercentage
      );
      this.userBalance = Math.floor(balanceIncrement * currentStep);

      this.cdr.detectChanges();

      if (currentStep >= steps) {
        this.BalancePercentege = targetPercentage;
        this.userBalance = balance;
        this.dashboardService.balanceAnimationShown.set(true);
        sub.unsubscribe();
      }
    });
  }

  cards: WritableSignal<Cards> = signal({
    opened: [],
    completed: [],
    pending: [],
    inProgress: [],
    delayed: [],
    rejected: [],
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
      >(
        httpRoutes.FETCH_ORDERS,
        {
          id: user.role === 'admin' ? null : user.id,
          // status,
          month,
          year,
        },
        this.skipLoaderHeader
      )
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

  startIface() {
    // Navigate to standalone image chat route which auto-starts camera in ngOnInit
    this.router.navigate(['/image-chat']);
  }

  updateBalance(amount: number) {
    this.http
      .post(httpRoutes.ADD_BALANCE, {
        userId: this.user.id,
        amount,
      })
      .subscribe((res) => {
        console.log(res);
        window.location.reload();
      });
  }

  get percentege() {
    return this.BalancePercentege;
  }
  openPaypalInfo() {
    this.paypalInfo.set(!this.paypalInfo());
  }
  getExpenses() {
    this.http
      .post(
        httpRoutes.GET_EXPENSES,
        { user: this.user.id },
        this.skipLoaderHeader
      )
      .subscribe((res: any) => {
        console.log('EXPENSES', res);
        this.expenses.set(res.map((item: any) => item.total));
        this.months.set(res.map((item: any) => item.month));
      });
  }

  handleBalanceClick() {
    this.router.navigate(['personal-area'], {
      relativeTo: this.activatedRoute,
      fragment: 'balance',
    });
  }

  getUnreadNotificationsCount(): void {
    const user = this.authService.user() as User;
    this.http
      .post(
        httpRoutes.NOTIFICATIONS,
        {
          userId: user?.id || '',
        },
        this.skipLoaderHeader
      )
      .subscribe({
        next: (data: any) => {
          const notifications = data.notifications || [];
          const unreadCount = notifications.filter(
            (n: any) => !n.isRead
          ).length;
          this.unreadNotificationsCount.set(unreadCount);
        },
        error: (error) => {
          console.error('Error loading notifications count:', error);
          this.unreadNotificationsCount.set(0);
        },
      });
  }

  goToNotifications(): void {
    this.router.navigate(['/dashboard/notifications']);
  }
}
