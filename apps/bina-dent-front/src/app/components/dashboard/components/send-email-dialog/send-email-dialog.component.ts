import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { firstValueFrom } from 'rxjs';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';

enum emailStatus {
  SUCCESS = 'success',
  ERROR = 'error',
  LOADING = 'loading',
}
@Component({
  selector: 'app-send-email-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './send-email-dialog.component.html',
  styleUrl: './send-email-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SendEmailDialogComponent {
  private dialogRef = inject(MatDialogRef<SendEmailDialogComponent>);
  private httpService = inject(HttpService);
  private dialogData = inject(MAT_DIALOG_DATA);

  private fb = inject(FormBuilder);
  public form = this.fb.group({
    emailAddress: ['kfirbracha@gmail.com', Validators.email],
    emailContent: [undefined],
    emailSubject: [`הזמנה מס׳ ${this.dialogData.order}`],
  });
  public emailStatusEnum = emailStatus;
  public emailStatus = signal(emailStatus.LOADING);
  public async handleEmailSent() {
    console.log(this.form.value);

    try {
      const emailResponse = await firstValueFrom(
        this.httpService.post<
          {
            emailAddress: string;
            emailContent?: string;
            emailSubject?: string;
          },
          { emailStatus: keyof typeof emailStatus }
        >(
          httpRoutes.EMAIL,
          this.form.value as {
            emailAddress: string;
            emailContent?: string;
            emailSubject?: string;
          }
        )
      ).then((res) => res);
      if (emailResponse.emailStatus) {
        this.emailStatus.set(emailResponse.emailStatus as emailStatus);
      }
    } catch (error) {
      this.emailStatus.set(emailStatus.ERROR);
    }
  }

  public closeDialog() {
    this.dialogRef.close();
  }
}
