import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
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
    this.http
      .post('http://localhost:3000/api/auth/login', {
        email: 'identicallabo@gmail.com',
        password: 'Me@101020203030',
      })
      .subscribe((res) => {
        console.log(res);
      });
  }
  http = inject(HttpClient);
  form = new FormGroup({
    username: new FormControl<string | undefined>(undefined, [
      Validators.required,
      Validators.maxLength(30),
    ]),
    password: new FormControl<string | undefined>(undefined, [
      Validators.required,
      Validators.maxLength(10),
    ]),
  });

  isFormError = signal(false);
  public handleLogin() {
    console.log(this.form.value);
    if (this.form.valid) {
      // HANDLE LOGIN
    } else {
      this.isFormError.set(true);
    }
  }
}
