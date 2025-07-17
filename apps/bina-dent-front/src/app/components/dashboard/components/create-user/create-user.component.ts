import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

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
  private dialog = inject(MatDialog);
  private router = inject(Router);
  userForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    name: ['', [Validators.required, Validators.minLength(2)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    balance: [0, [Validators.required, Validators.minLength(1)]],
    phoneNumber: [
      '',
      [
        Validators.required,
        Validators.pattern(
          /^(?:(?:(\+972|972)|0)(?:-| )?)?(?:([0-9]{2,3})(?:-| )?)?([0-9]{7})$/
        ),
      ],
    ],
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
    {
      name: 'phoneNumber',
      label: 'מספר טלפון',
      type: 'text',
    },
  ];

  handleFormSubmit() {
    if (this.userForm.valid) {
      const phoneNumber = this.userForm.value.phoneNumber;
      const formattedPhoneNumber = phoneNumber?.startsWith('0')
        ? '+972' + phoneNumber.slice(1)
        : phoneNumber;

      this.http
        .post(httpRoutes.CREATE_USER, {
          ...this.userForm.value,
          isActive: true,
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
          balance: +this.userForm.value.balance!,
          phoneNumber: formattedPhoneNumber,
        })
        .subscribe((res) => {
          this.dialog
            .open(ConfirmDialogComponent, {
              height: '200px',
              width: '400px',
              data: {
                text: 'המשתמש נוצר בהצלחה',
                buttonText: 'המשך',
                buttonColor: 'primary',
                isNavigation: true,
              },
            })
            .afterClosed()
            .subscribe(() => {
              this.router.navigate(['/dashboard/clients']);
            });
          console.log({ res });
        });
    }
  }
}
