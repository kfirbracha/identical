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
import { ReactiveFormsModule } from '@angular/forms';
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
  users: WritableSignal<User[]> = signal([]);
  dataSource = new MatTableDataSource<User>(this.users());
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

  getPercentage(value: number): number {
    return (value / this.dataSource.data.length) * 100;
  }
}
