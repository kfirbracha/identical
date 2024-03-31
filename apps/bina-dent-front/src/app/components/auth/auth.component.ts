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
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { User } from '@bina-dent-workspace/interfaces';
import { httpRoutes } from '../../shared/http/http.routes';
import { HttpService } from '../../shared/http/http.service';
import { AuthService } from '../../shared/services/auth/auth.service';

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
  ],
})
export class AuthComponent {
  constructor() {
    this.form.valueChanges.subscribe((value) => {
      this.isFormError.set(false);
    });
  }
  http = inject(HttpService);
  router = inject(Router);
  authService = inject(AuthService);
  form = new FormGroup({
    username: new FormControl<string | undefined>('identicallabo@gmail.com', [
      Validators.required,
      Validators.maxLength(30),
    ]),
    password: new FormControl<string | undefined>('Me@101020203030', [
      Validators.required,
      Validators.maxLength(20),
    ]),
  });

  isFormError = signal(false);
  public handleLogin() {
    if (this.form.valid) {
      // HANDLE LOGIN
      this.http
        .post<
          {
            email: string;
            password: string;
          },
          User
        >(httpRoutes.AUTH, {
          email: this.form.value.username as string,
          password: this.form.value.password as string,
        })
        .subscribe((res) => {
          if (res) {
            this.authService.user.set(res);
            this.router.navigate(['/dashboard']);
          }
        });
    } else {
      this.isFormError.set(true);
    }
  }
}
