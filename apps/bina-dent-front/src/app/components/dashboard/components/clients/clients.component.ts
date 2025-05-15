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
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { User, UserEnum, UserToHebrew } from '@bina-dent-workspace';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { ClientAddBalanceDialogComponent } from './client-add-balance-dialog/client-add-balance-dialog.component';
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
    FormsModule,
    MatDialogModule,
    MatIconModule,
  ],
  templateUrl: './clients.component.html',
  styleUrl: './clients.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientsComponent implements OnInit {
  private http = inject(HttpService);
  private cdr = inject(ChangeDetectorRef);
  private dialog = inject(MatDialog);

  balance = new FormControl(0);
  users: WritableSignal<User[]> = signal([]);
  dataSource = new MatTableDataSource<User>(this.users());
  initialDataSource: User[] = [];
  search: WritableSignal<string | undefined> = signal(undefined);
  editRowIndex = -1;
  private user = {
    id: '',
    email: '',
    password: '',
    name: '',
    role: '',
    balance: 0,
    // edit: '',
  };
  userToHebrew = UserToHebrew;
  columnDisplay = Object.keys(this.user);
  paidOrders = 0;
  awaitingPaymentOrders = 0;
  ngOnInit(): void {
    this.getClients();
  }

  private getClients() {
    this.http.post(httpRoutes.GET_USERS, { id: undefined }).subscribe((res) => {
      this.users.set(res as User[]);
      this.initialDataSource = res as User[];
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

  onSearch(value: string) {
    console.log('value', value);

    this.search.set(value);
    this.dataSource.data = this.initialDataSource;
    if (value.length > 0) {
      const newData = this.dataSource.data.filter((element) => {
        console.log(element);

        return (
          Object.keys(element).filter((key) => {
            return element[key as keyof typeof UserEnum]
              ?.toString()
              .toLowerCase()
              ?.includes(value.toLowerCase());
          }).length > 0
        );
      });
      this.dataSource.data = newData;
    } else {
      this.dataSource.data = this.initialDataSource;
    }

    this.cdr.markForCheck();
  }

  onAddBalance(element: User) {
    console.log({ element });

    this.dialog
      .open(ClientAddBalanceDialogComponent, {
        data: {
          user: element,
        },
      })
      .afterClosed()
      .subscribe((res) => {
        this.getClients();
      });
  }
}
