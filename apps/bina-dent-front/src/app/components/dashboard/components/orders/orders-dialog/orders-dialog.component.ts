import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
@Component({
  selector: 'app-orders-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule],
  templateUrl: './orders-dialog.component.html',
  styleUrl: './orders-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersDialogComponent {
  ref = inject(MatDialogRef<OrdersDialogComponent>);
  rejectionNote = signal('');

  handleInput(event: any) {
    this.rejectionNote.set(event.target.value);
  }

  handleClose() {
    this.ref.close({
      rejectionNote: this.rejectionNote(),
    });
  }
}
