import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatStepperModule } from '@angular/material/stepper';
import { Router } from '@angular/router';
import { User } from '@bina-dent-workspace';
import { firstValueFrom } from 'rxjs';
import { httpRoutes } from '../../../shared/http/http.routes';
import { HttpService } from '../../../shared/http/http.service';
import { AuthService } from '../../../shared/services/auth/auth.service';
import { ConfirmDialogComponent } from '../../dashboard/components/confirm-dialog/confirm-dialog.component';
declare const paypal: any;

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    FormsModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButtonModule,
    MatStepperModule,
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent implements AfterViewInit {
  constructor() {
    this.registerForm.valueChanges.subscribe(() => {
      this.isRegisterError.set(false);
    });
  }
  paypalPayAmount = 2000;
  isPayDisabled = signal(false);
  paypalPaymentWindow = signal(false);
  dialog = inject(MatDialog);
  ngAfterViewInit(): void {
    paypal
      .Buttons({
        createSubscription: (data: any, actions: any) => {
          return actions.subscription.create({
            // plan_id: 'P-1W710962X7431324FNBFP5XQ',
            plan_id: 'P-97N93895LK207590RNBWTUQI',
          });
        },
        // createOrder: (data: any, actions: any) => {
        //   return actions.order.create({
        //     purchase_units: [
        //       {
        //         amount: {
        //           value: this.paypalPayAmount.toString(), // Set your amount
        //         },
        //       },
        //     ],
        //   });
        // },
        onApprove: (data: any, actions: any) => {
          this.isPayDisabled.set(false);
          this.paypalPaymentWindow.set(false);
          console.log('data', data);
          console.log('Subscription', data.subscriptionID);
          // Update user after payment
          this.handleSubscriptionComplete(data.subscriptionID);
        },
        onError: (err: any) => {
          console.error('PayPal Checkout error:', err);
        },
      })
      .render('#paypal-button-container');
  }
  http = inject(HttpService);
  router = inject(Router);
  authService = inject(AuthService);

  registerForm = new FormGroup({
    email: new FormControl<string | undefined>(undefined, [
      Validators.required,
      Validators.email,
      Validators.maxLength(50),
    ]),
    name: new FormControl<string | undefined>(undefined, [
      Validators.required,
      Validators.minLength(2),
    ]),
    password: new FormControl<string | undefined>(undefined, [
      Validators.required,
      Validators.minLength(6),
      Validators.maxLength(20),
    ]),
    confirmPassword: new FormControl<string | undefined>(undefined, [
      Validators.required,
      Validators.minLength(6),
      Validators.maxLength(20),
    ]),
    phoneNumber: new FormControl<string | undefined>(undefined, [
      Validators.required,
      Validators.pattern(
        /^(?:(?:(\+972|972)|0)(?:-| )?)?(?:([0-9]{2,3})(?:-| )?)?([0-9]{7})$/
      ),
    ]),
  });

  isRegisterError = signal(false);
  registerErrorMessage = signal('');

  // Store the created user for later update
  private registeredUser: User | null = null;

  // Called when user clicks 'Continue to Payment'
  public async onContinueToPayment(stepper: any) {
    if (this.registerForm.valid) {
      const { email, name, password, confirmPassword, phoneNumber } =
        this.registerForm.value;
      if (password !== confirmPassword) {
        this.isRegisterError.set(true);
        this.registerErrorMessage.set('Passwords do not match');
        return;
      }
      let formattedPhoneNumber = phoneNumber;
      if (phoneNumber && phoneNumber.startsWith('0')) {
        formattedPhoneNumber = '+972' + phoneNumber.slice(1);
      }
      const user = await firstValueFrom(
        this.http.post<{ email: string }, any>(httpRoutes.GET_USER_BY_EMAIL, {
          email: email?.trim() as string,
        })
      );
      if (user) {
        this.isRegisterError.set(true);
        this.registerErrorMessage.set('User already exists');
        return;
      }
      console.log('user', user);
      this.http
        .post<
          {
            email: string;
            name: string;
            password: string;
            phoneNumber: string;
            role: string;
            isActive?: boolean;
          },
          User
        >(httpRoutes.CREATE_USER, {
          email: email?.trim() as string,
          name: name?.trim() as string,
          password: password?.trim() as string,
          phoneNumber: formattedPhoneNumber as string,
          role: 'user',
          isActive: false,
        })
        .subscribe({
          next: (res: User) => {
            if (res) {
              console.log('res', res);

              // this.registeredUser = res;
              // this.authService.user.set(res);
              stepper.next(); // Move to payment step
            }
            this.http
              .post<{ email: string }, any>(httpRoutes.GET_USER_BY_EMAIL, {
                email: email?.trim() as string,
              })
              .subscribe({
                next: (res: any) => {
                  console.log('res', res);
                  this.registeredUser = res;
                },
              });
          },
          error: (err: unknown) => {
            this.isRegisterError.set(true);
            this.registerErrorMessage.set('Registration failed. Try again.');
          },
        });
    } else {
      this.isRegisterError.set(true);
      this.registerErrorMessage.set('Please fill all fields correctly.');
    }
  }

  // Method to update user after successful subscription
  public handleSubscriptionComplete(subscriptionId: string) {
    console.log('subscriptionId', subscriptionId);
    console.log('this.registeredUser', this.registeredUser);
    if (!this.registeredUser) {
      this.isRegisterError.set(true);
      this.registerErrorMessage.set('User not found for update.');
      return;
    }
    this.http
      .post<
        {
          id: string;
          isActive: boolean;
          subscriptionId: string;
        },
        User
      >(httpRoutes.UPDATE_USER_DATA, {
        id: this.registeredUser.id,
        isActive: true,
        subscriptionId,
      })
      .subscribe({
        next: (res: User) => {
          if (res) {
            this.dialog
              .open(ConfirmDialogComponent, {
                data: {
                  text: 'המשתמש נוסף בהצלחה',
                  buttonText: 'סגור',
                  buttonColor: 'primary',
                  isNavigation: false,
                },
              })
              .afterClosed()
              .subscribe(() => {
                this.authService.user.set(res);
                this.router.navigate(['']);
              });
          }
        },
        error: (err: unknown) => {
          this.isRegisterError.set(true);
          this.registerErrorMessage.set('Failed to update user after payment.');
        },
      });
  }
}
