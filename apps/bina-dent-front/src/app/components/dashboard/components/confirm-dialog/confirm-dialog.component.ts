import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, RouterModule],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialogComponent {
  private dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);
  private router = inject(Router);
  public dialogData: {
    orderId: string;
    text: string;
    buttonText: string;
    buttonColor: string;
    isNavigation: string;
    confirmButtonCallback?: () => void;
    cancelButtonCallback: () => void;
  } = inject(MAT_DIALOG_DATA);
  public confirm() {
    if (this.dialogData.isNavigation) {
      this.router.navigate(['dashboard/orders']);
    }
    if (this.dialogData.confirmButtonCallback) {
      this.dialogData.confirmButtonCallback();
      return;
    }
    this.dialogRef.close();
  }
  public cancel() {
    if (this.dialogData.cancelButtonCallback) {
      this.dialogData.cancelButtonCallback();
      return;
    }
    this.dialogRef.close();
  }
}
