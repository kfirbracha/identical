import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  WritableSignal,
  inject,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { User } from '@bina-dent-workspace';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    ReactiveFormsModule,
    MatProgressBarModule,
  ],
  templateUrl: './clients.component.html',
  styleUrl: './clients.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientsComponent implements OnInit {
  private http = inject(HttpService);
  private cdr = inject(ChangeDetectorRef);
  balance = new FormControl(0);
  users: WritableSignal<User[]> = signal([]);
  dataSource = new MatTableDataSource<User>(this.users());
  editRowIndex = -1;
  private user = {
    id: '',
    email: '',
    name: '',
    role: '',
    balance: 0,
    edit: '',
  };
  columnDisplay = Object.keys(this.user);
  paidOrders = 0;
  awaitingPaymentOrders = 0;
  ngOnInit(): void {
    this.http.post(httpRoutes.GET_USERS, { id: undefined }).subscribe((res) => {
      this.users.set(res as User[]);
      this.dataSource.data = this.users();
      this.cdr.markForCheck();
    });
  }

  isEditMode(index: number): boolean {
    return this.editRowIndex === index;
  }
  toggleEdit(row: any, index: number) {
    if (this.editRowIndex === index) {
      this.editRowIndex = -1; // Close edit mode if already open
    } else {
      this.balance.setValue(row.balance);
      this.editRowIndex = index;
    }
    this.cdr.markForCheck();
  }
  getPercentage(value: number): number {
    return (value / this.dataSource.data.length) * 100;
  }

  onSaveChanges(element: any, rowIndex: number) {
    console.log({ element, balance: this.balance });

    if (+element.balance !== this.balance.value) {
      this.http
        .post(httpRoutes.UPDATE_USER_DATA, {
          ...element,
          balance: this.balance.value,
        })
        .subscribe((res) => {
          this.dataSource.data[rowIndex].balance = this.balance.value!;
          this.toggleEdit(element, rowIndex);
        });
    } else {
      this.toggleEdit(element, rowIndex);
    }
  }
}
