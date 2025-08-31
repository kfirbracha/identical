import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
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
import { Router } from '@angular/router';
import { User } from '@bina-dent-workspace';
import { PwaDownloadComponent } from '../../shared/components/pwa-download/pwa-download.component';
import { httpRoutes } from '../../shared/http/http.routes';
import { HttpService } from '../../shared/http/http.service';
import { AuthService } from '../../shared/services/auth/auth.service';
import { PushNotificationsService } from '../../shared/services/push-notifications/push-notifications.service';
import { ConfirmDialogComponent } from '../dashboard/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    FormsModule,
    ReactiveFormsModule,
    FormsModule,
    MatInputModule,
    MatButtonModule,
    HttpClientModule,
    PwaDownloadComponent,
  ],
})
export class AuthComponent {
  constructor() {
    this.loginForm.valueChanges.subscribe(() => {
      this.isFormError.set(false);
    });
    this.registerForm.valueChanges.subscribe(() => {
      this.isRegisterError.set(false);
    });
  }
  http = inject(HttpService);
  router = inject(Router);
  authService = inject(AuthService);
  dialog = inject(MatDialog);
  push = inject(PushNotificationsService);
  // Toggle between login and register
  mode = signal<'login' | 'register'>('login');

  loginForm = new FormGroup({
    username: new FormControl<string | undefined>(undefined, [
      Validators.required,
      Validators.maxLength(30),
    ]),
    password: new FormControl<string | undefined>(undefined, [
      Validators.required,
      Validators.maxLength(20),
    ]),
  });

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

  isFormError = signal(false);
  isRegisterError = signal(false);
  registerErrorMessage = signal('');

  isLoginRoute() {
    return this.router.url === '/auth' || this.router.url === '/auth/';
  }

  isRegisterRoute() {
    return this.router.url === '/auth/register';
  }

  public handleLogin() {
    if (this.loginForm.valid) {
      this.http
        .post<
          {
            email: string;
            password: string;
          },
          User
        >(httpRoutes.AUTH, {
          email: this.loginForm.value.username?.trim() as string,
          password: this.loginForm.value.password?.trim() as string,
        })
        .subscribe((res) => {
          console.log('RES IS ::::', res);
          if (res) {
            if (!res?.isActive) {
              this.dialog
                .open(ConfirmDialogComponent, {
                  data: {
                    text: 'המשתמש אינו פעיל, יש לחדש מנוי',
                    buttonText: 'סגור',
                    buttonColor: 'primary',
                    isNavigation: false,
                  },
                })
                .afterClosed()
                .subscribe(() => {
                  this.authService.user.set(res);
                  this.router.navigate(['/subscribe']);
                });

              return;
            }
            this.authService.user.set(res);
            this.authService.currentSessionUserBalance.set(res.balance!);
            // Fire-and-forget push token registration
            this.push.initAndRegister();
            this.router.navigate(['/dashboard']);
          }
        });
    } else {
      this.isFormError.set(true);
    }
  }

  public handleRegister() {
    if (this.registerForm.valid) {
      const { email, name, password, confirmPassword, phoneNumber } =
        this.registerForm.value;
      if (password !== confirmPassword) {
        this.isRegisterError.set(true);
        this.registerErrorMessage.set('Passwords do not match');
        return;
      }
      // Format phone number as in create-user.component.ts
      let formattedPhoneNumber = phoneNumber;
      if (phoneNumber && phoneNumber.startsWith('0')) {
        formattedPhoneNumber = '+972' + phoneNumber.slice(1);
      }
      // Call backend to register
      // this.http
      //   .post<
      //     {
      //       email: string;
      //       name: string;
      //       password: string;
      //       phoneNumber: string;
      //       role: string;
      //       isActive?: boolean;
      //     },
      //     User
      //   >(httpRoutes.CREATE_USER, {
      //     email: email?.trim() as string,
      //     name: name?.trim() as string,
      //     password: password?.trim() as string,
      //     phoneNumber: formattedPhoneNumber as string,
      //     role: 'user',
      //     isActive: false,
      //   })
      //   .subscribe({
      //     next: (res) => {
      //       if (res) {
      // this.authService.user.set(res);
      this.router.navigate(['/subscribe']);
      //     }
      //   },
      //   error: (err) => {
      //     this.isRegisterError.set(true);
      //     this.registerErrorMessage.set('Registration failed. Try again.');
      //   },
      // });
    } else {
      this.isRegisterError.set(true);
      this.registerErrorMessage.set('Please fill all fields correctly.');
    }
  }
}
