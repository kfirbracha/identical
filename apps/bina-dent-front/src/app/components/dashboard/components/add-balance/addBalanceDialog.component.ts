import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { User } from '@bina-dent-workspace';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';
@Component({
  selector: 'app-add-balance-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './addBalanceDialog.component.html',
  styleUrl: './addBalanceDialog.component.scss',
})
export class AddBalanceDialogComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private user = this.authService.user() as User;
  private dialogRef = inject(MatDialogRef<AddBalanceDialogComponent>);
  form = this.fb.group({
    balance: [0],
    userId: [this.user.id],
  });
  private httpService = inject(HttpService);
  onSubmit() {
    console.log(this.form.value);
    this.httpService
      .post(httpRoutes.ADD_BALANCE, {
        userId: this.form.value.userId,
        amount: this.form.value.balance,
      })
      .subscribe((res) => {
        console.log({ res });
        this.dialogRef.close(res);
      });
  }
}
