import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { User } from '@bina-dent-workspace';
import { httpRoutes } from '../../shared/http/http.routes';
import { HttpService } from '../../shared/http/http.service';
import { AuthService } from '../../shared/services/auth/auth.service';
import { ConfirmDialogComponent } from '../dashboard/components/confirm-dialog/confirm-dialog.component';

declare const paypal: any;

@Component({
  selector: 'app-subscribe',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './subscribe.component.html',
  styleUrl: './subscribe.component.scss',
})
export class SubscribeComponent implements AfterViewInit, OnInit {
  paymentSuccess = signal(false);
  paymentError = signal(false);
  showPaypal = false;
  http = inject(HttpService);
  authService = inject(AuthService);
  user = this.authService.user() as User;
  dialog = inject(MatDialog);
  router = inject(Router);
  ngOnInit(): void {
    if (!this.user.id) {
      this.authService.user.set('');
      this.router.navigate(['/auth']);
    }
  }
  ngAfterViewInit(): void {
    paypal
      .Buttons({
        createOrder: (data: any, actions: any) => {
          return actions.order.create({
            purchase_units: [
              {
                amount: {
                  value: '2000',
                },
                description: 'BinaDent Monthly Subscription',
              },
            ],
          });
        },
        onApprove: (data: any, actions: any) => {
          this.paymentSuccess.set(true);
          this.http
            .post<
              {
                id: string;
                isActive: boolean;
                subscriptionId: string;
              },
              User
            >(httpRoutes.UPDATE_USER_DATA, {
              id: this.user?.id,
              isActive: true,
              subscriptionId: data.subscriptionId,
            })
            .subscribe((res) => {
              this.dialog
                .open(ConfirmDialogComponent, {
                  data: {
                    text: 'המנוי חודש בהצלחה',
                    buttonText: 'סגור',
                    buttonColor: 'primary',
                    isNavigation: false,
                  },
                })
                .afterClosed()
                .subscribe(() => {
                  this.authService.user.set(res);
                  this.router.navigate(['/dashboard']);
                });
            });
        },
        onError: (err: any) => {
          this.paymentError.set(true);
        },
      })
      .render('#paypal-button-container');
  }
}
