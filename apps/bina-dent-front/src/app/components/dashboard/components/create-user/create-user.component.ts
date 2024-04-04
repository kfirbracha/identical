import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';

@Component({
  selector: 'app-create-user',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatButtonModule,
    MatInputModule,
  ],
  templateUrl: './create-user.component.html',
  styleUrl: './create-user.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateUserComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpService);

  userForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    name: ['', [Validators.required, Validators.minLength(2)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    balance: [0, [Validators.required, Validators.minLength(1)]],
    role: ['user'],
  });
  formKeys = [
    {
      name: 'email',
      label: 'אימייל',
      type: 'email',
    },
    {
      name: 'name',
      label: 'שם',
      type: 'text',
    },
    {
      name: 'password',
      label: 'סיסמה',
      type: 'text',
    },
    {
      name: 'balance',
      label: 'יתרה',
      type: 'number',
    },
  ];

  handleFormSubmit() {
    if (this.userForm.valid)
      this.http
        .post(httpRoutes.CREATE_USER, {
          ...this.userForm.value,
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
          balance: +this.userForm.value.balance!,
        })
        .subscribe((res) => {
          console.log({ res });
        });
  }
}
