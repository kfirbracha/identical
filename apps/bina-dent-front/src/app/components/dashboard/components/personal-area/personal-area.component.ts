import { CommonModule, Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterModule } from '@angular/router';
import { User } from '@bina-dent-workspace';
import { httpRoutes } from 'apps/bina-dent-front/src/app/shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { PayPalScriptService } from '../../../../shared/services/paypal-script.service';
import { BalanceChargingHistoryComponent } from './balance-charging-history/balance-charging-history.component';
import { BalancePaperHistoryComponent } from './balance-paper-history/balance-paper-history.component';
import { LoadBalanceComponent } from './load-balance/load-balance.component';
// import { httpRoutes } from 'apps/bina-dent-front/src/app/shared/http/http.routes';
declare const paypal: any;
@Component({
  selector: 'app-personal-area',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    RouterModule,
    LoadBalanceComponent,
    BalancePaperHistoryComponent,
    BalanceChargingHistoryComponent,
    FormsModule,
  ],
  templateUrl: './personal-area.component.html',
  styleUrl: './personal-area.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonalAreaComponent {
  private http = inject(HttpService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private paypalScriptService = inject(PayPalScriptService);
  isPayDisabled = signal(false);
  paypalPayAmount = 0;
  paypalPaymentWindow = signal(false);
  paypalInfo = signal(false);
  openPaypalInfo() {
    this.paypalInfo.set(!this.paypalInfo());
  }
  onPayWithPaypal() {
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
  loadBalanceWindow = signal(false);
  user = this.authService.user() as User;
  papersHistoryWindow = signal(false);
  chargingHistoryWindow = signal(true);
  amountToPay = 9.99;

  location = inject(Location);
  handleNewOrderClick() {
    this.router.navigate(['/dashboard/create-order']);
  }
  handleNewLoadBalancigClick() {
    this.loadBalanceWindow.set(!this.loadBalanceWindow());
    this.chargingHistoryWindow.set(false);
    this.papersHistoryWindow.set(false);
    this.paypalPaymentWindow.set(false);
    this.cdr.markForCheck();
  }

  handleShowChargingHistoryClick() {
    this.chargingHistoryWindow.set(!this.chargingHistoryWindow());
    this.loadBalanceWindow.set(false);
    this.papersHistoryWindow.set(false);
    this.paypalPaymentWindow.set(false);
    this.cdr.markForCheck();
  }

  handlePapersHistoryClick() {
    this.papersHistoryWindow.set(!this.papersHistoryWindow());
    this.loadBalanceWindow.set(false);
    this.chargingHistoryWindow.set(false);
    this.paypalPaymentWindow.set(false);
    this.cdr.markForCheck();
  }

  handlePayPalPayment() {
    this.loadBalanceWindow.set(false);
    this.chargingHistoryWindow.set(false);
    this.papersHistoryWindow.set(false);
    this.paypalPaymentWindow.set(true);
    this.isPayDisabled.set(true);
    // Logic to open PayPal payment window
    this.cdr.markForCheck();
  }
  public updateBalance(amount: number) {
    this.http
      .post(httpRoutes.ADD_BALANCE, {
        userId: this.user.id,
        amount: amount,
      })
      .subscribe((res: any) => {
        if (res.success) {
          console.log({ res });
        }
        window.location.reload();
      });
  }
  handleCancelSubscription() {
    console.log('USER IS ::::', this.user);

    this.http
      .post(httpRoutes.CANCEL_SUBSCRIPTION, {
        ...this.user,
      })
      .subscribe((res: any) => {
        console.log({ res });
        this.authService.logout();
        window.location.reload();
      });
  }
}
