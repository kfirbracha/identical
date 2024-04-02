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
import { MatButtonModule } from '@angular/material/button';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { User } from '@bina-dent-workspace';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { DashboardService } from '../../dashboard.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatSortModule,
    MatSelectModule,
    MatButtonModule,
  ],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersComponent implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);
  isAdmin = (this.authService.user() as User).role === 'admin'; // or false, based on your application logic
  editRowIndex = -1;
  statuses = [
    { value: 'pending', viewValue: 'Pending' },
    { value: 'processing', viewValue: 'Processing' },
    { value: 'completed', viewValue: 'Completed' },
  ];
  dataSource = new MatTableDataSource<any>();
  length = 0;
  displayedColumns: string[] = [
    'ticket',
    'paymentStatus',
    'status',
    'id',
    'orderTotalPrice',
    'edit',
  ]; // Include 'id' column

  selectedStatus = '';
  private http = inject(HttpService);
  dashboardService = inject(DashboardService);
  orders: WritableSignal<any[]> = signal([]);
  ngOnInit(): void {
    this.http
      .post(httpRoutes.ORDERS_BY_STATUS, {
        status: 'pending',
        //  this.dashboardService.status(),
      })
      .subscribe((res) => {
        this.dataSource.data = res as any;
        console.log({ res });
        this.orders.set(res as any[]);
      });
  }
  onSelectChange(event: any) {
    console.log(event);
    // Add your logic here
  }

  toggleEdit(row: any, index: number) {
    if (this.editRowIndex === index) {
      this.editRowIndex = -1; // Close edit mode if already open
    } else {
      this.editRowIndex = index;
    }
    this.cdr.markForCheck();
    console.log(this.editRowIndex);
  }

  isEditMode(index: number): boolean {
    return this.editRowIndex === index;
  }

  onStatusChange(event: MatSelectChange) {
    console.log(event, 'event');
    this.selectedStatus = event.value;
  }

  onSaveChanges(element: any, rowIndex: number) {
    this.toggleEdit(element, rowIndex);
    this.http
      .post(httpRoutes.ORDERS, {
        element,
        status: this.selectedStatus,
      })
      .subscribe((res) => {
        res;
      });
    this.selectedStatus = '';
    //TODO: ADD UPDATE ORDER STATUS API
  }
}
