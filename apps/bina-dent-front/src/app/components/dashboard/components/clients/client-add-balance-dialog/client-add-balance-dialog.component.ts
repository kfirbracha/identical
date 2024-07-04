import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { httpRoutes } from 'apps/bina-dent-front/src/app/shared/http/http.routes';
import { HttpService } from '../../../../../shared/http/http.service';

@Component({
  selector: 'app-client-add-balance-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIcon,
    ReactiveFormsModule,
    MatInputModule,
    MatFormFieldModule,
  ],
  templateUrl: './client-add-balance-dialog.component.html',
  styleUrl: './client-add-balance-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientAddBalanceDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<ClientAddBalanceDialogComponent>);
  private httpService = inject(HttpService);
  private data = inject(MAT_DIALOG_DATA);
  form = this.fb.group({
    amount: [0],
  });

  public onAddBalance() {
    console.log(this.data.user.id);

    if (this.form.value.amount !== 0) {
      this.httpService
        .post(httpRoutes.TOP_UP_USER_BALANCE, {
          amount: this.form.value.amount,
          userId: this.data.user.id,
          date: Date.now(),
        })
        .subscribe((res: any) => {
          if (res.success) {
            return this.dialogRef.close(true);
          }
        });
    } else {
      this.form.controls.amount.setErrors({ required: true });
    }
  }
}
