import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, Router } from '@angular/router';
import { Order, User } from '@bina-dent-workspace';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AddBalanceDialogComponent } from '../add-balance/addBalanceDialog.component';
@Component({
  selector: 'app-user',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatTableModule,
    MatSelectModule,
    MatDialogModule,
    MatTabsModule,
    MatIconModule,
  ],
  templateUrl: './user.component.html',
  styleUrl: './user.component.scss',
  providers: [DatePipe],
})
export class UserComponent implements OnInit {
  private dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);
  private httpService = inject(HttpService);
  public user = signal<User | undefined>(undefined);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private datePipe = inject(DatePipe);
  private originalUserDetails = signal<User | undefined>(undefined);
  public form = this.fb.group({
    id: [{ value: '', disabled: true }],
    clientId: [{ value: '', disabled: true }],
    name: [''],
    email: [''],
    // balance: [''],
    isActive: [true],
    role: [''],
    phoneNumber: [''],
  });
  orders: Order[] = [];
  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = [
    'ticket',
    'paymentStatus',
    'status',
    'creationDate',
    'אורטודנטיהקשתיות',
    // 'בהזמנה מוברגת - האם להפוך למודבק על שתלים כשיש חור בבוקל',
    // 'גוף הכרטיסים',
    // 'האם לבצע מבנה אינדיבידואלי',
    // 'האם לכסות שתלים חשופים או נציג של מבנים מעל החניכיים',
    'הזמנת שליח',
    // 'כתרים',
    // 'מידע ויש אנדרקט',
    // 'מידע ויש בעיית מקום עם הנגדי',
    // 'מידע וצריך להוסיף חרסינה ורודה דימוי חניכיים האם ניתן להוסיף? ',
    'נושא',
    'סוג PIN סריקה',
    'סוג עבודה',
    'עדיפות',
    'צבע',
    // 'צירוף קבצים',
    'שרות',
    'תותבות',
    'orderTotalPrice',
  ];
  ngOnInit(): void {
    this.initUserDetails();
  }

  private initUserDetails() {
    this.httpService
      .get<User>(
        httpRoutes.CREATE_USER + '/' + this.route.snapshot.params['id']
      )
      .subscribe((user: User) => {
        console.log({ user });
        this.user.set(user);
        this.originalUserDetails.set(user);
        this.form.setValue({
          id: user.id,
          clientId: user.clientId ?? null,
          name: user.name,
          isActive: user.isActive ?? null,
          email: user.email,
          role: user.role,
          phoneNumber: user.phoneNumber || '',
        });
      });
    this.httpService
      .post(httpRoutes.ORDERS_BY_STATUS, {
        id: this.route.snapshot.params['id'],
      })
      .subscribe((res) => {
        this.orders = res as Order[];
        this.dataSource.data = res as any;
        console.log({ res });
      });
  }

  getElementTotalPrice(totalPrice: any) {
    return Math.round(totalPrice * 1.18);
  }

  navigateToOrder(id: string) {
    const order = this.orders.find((order) => order.ticket === id);
    this.router.navigate([`/dashboard/ticket/${order?.id}`]);
  }

  onSubmit() {
    console.log(this.form.value);
    let adminIsActive;
    if (this.form.value.isActive && !this.originalUserDetails()?.isActive) {
      adminIsActive = true;
    }
    const formattedPhoneNumber = this.form.value.phoneNumber?.startsWith('0')
      ? '+972' + this.form.value.phoneNumber.slice(1)
      : this.form.value.phoneNumber;
    this.httpService
      .post(`${httpRoutes.CREATE_USER}/${this.user()?.id}`, {
        ...this.form.value,
        adminIsActive,
        phoneNumber: formattedPhoneNumber,
      })
      .subscribe((res) => {
        console.log({ res });
      });
  }
  addBalance() {
    console.log('clicked');

    this.dialog
      .open(AddBalanceDialogComponent, {})
      .afterClosed()
      .subscribe((res) => {
        console.log({ res });
        if (res) {
          this.initUserDetails();
        }
      });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataSource.filter = filterValue;
    console.log(this.dataSource.filter);
    this.dataSource.filterPredicate = (data: any, filter: string) => {
      const ticketMatch =
        Object.keys(data).findIndex((key) => {
          return data[key]
            ? data[key].toString().toLowerCase().includes(filter)
            : false;
        }) !== -1;
      let dateMatch = this.datePipe
        .transform(data.creationDate, 'dd/MM/yyyy')
        ?.includes(filter);
      if (dateMatch === undefined) {
        dateMatch = false;
      }
      return ticketMatch || dateMatch;
    };
  }
}
