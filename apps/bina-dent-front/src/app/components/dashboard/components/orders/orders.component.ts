import { CommonModule, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  ViewChild,
  WritableSignal,
  inject,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import {
  MatDatepicker,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router, RouterModule } from '@angular/router';
import { OrderStatus, User } from '@bina-dent-workspace';
import moment, { Moment } from 'moment';
import { firstValueFrom } from 'rxjs';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { FormField } from '../../../../shared/interfaces/form-field.interface';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { DeliveryDateService } from '../../../../shared/services/delivery-date/delivery-date.service';
import { DashboardService } from '../../dashboard.service';
import { SendEmailDialogComponent } from '../send-email-dialog/send-email-dialog.component';
import { LocalstorageService } from './../../../../shared/services/localstorage/localstorage.service';
import { OrdersDialogComponent } from './orders-dialog/orders-dialog.component';
@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatSortModule,
    MatSelectModule,
    MatButtonModule,
    MatDialogModule,
    RouterModule,
    MatInputModule,
    MatIconModule,
    MatPaginatorModule,
    MatDatepickerModule,
    MatNativeDateModule,
    ReactiveFormsModule,
  ],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DatePipe],
})
export class OrdersComponent implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  @ViewChild(MatSort) sort!: MatSort;
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private localStorageService = inject(LocalstorageService);
  private router = inject(Router);
  private user = this.authService.user() as User;
  private httpService = inject(HttpService);
  private datePipe = inject(DatePipe);
  isAdmin = (this.authService.user() as User).role === 'admin'; // or false, based on your application logic
  editRowIndex = -1;
  statuses = Object.keys(OrderStatus).map((key) => ({
    value: OrderStatus[key as keyof typeof OrderStatus],
    viewValue: OrderStatus[key as keyof typeof OrderStatus],
  }));

  data = signal<any>({});
  dataSource = new MatTableDataSource<any>();
  length = 0;
  displayedColumns: string[] = [
    ...(this.isAdmin ? ['adminOrderId'] : []),
    'ticket',
    'paymentStatus',
    'status',
    'creationDate',
    'expectedDeliveryDate',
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
    'edit',
  ]; // Include 'id' column

  selectedStatus = '';
  private http = inject(HttpService);
  dashboardService = inject(DashboardService);
  orders: WritableSignal<any[]> = signal([]);
  formFieldsArray: FormField[] = [];
  israeliHolidays: string[] = [];
  private deliveryDateService = inject(DeliveryDateService);
  date = new FormControl();
  ngOnInit(): void {
    const ctrlValue = moment();
    this.date.setValue(ctrlValue);
    console.log({ isAdmin: this.isAdmin });

    this.date.valueChanges.subscribe((newDate) => {
      this.filterByDate(newDate);
    });

    this.loadData();
  }
  async loadData() {
    const month = this.date.value ? this.date.value.month() + 1 : undefined;
    const year = this.date.value ? this.date.value.year() : undefined;
    const formFields = await firstValueFrom(
      this.httpService.post(httpRoutes.FORM_FIELDS)
    ).then((res) => res);
    this.formFieldsArray = formFields as FormField[];
    this.http
      .post(httpRoutes.ORDERS_BY_STATUS, {
        status: this.dashboardService.status(),
        id: this.user.id,
        // month,
        // year,
      })
      .subscribe((res) => {
        console.log({ res });

        this.dataSource.sort = this.sort;
        const proccesedData = (res as any).map((order: any) => {
          const processedOrder = Object.keys(order).reduce(
            (accu: any, key: string) => {
              if (!accu) {
                accu = {};
              }

              const formField = (formFields as any)?.find(
                (formField: any) => formField.name === key
              );

              if (formField && formField.type === 'select') {
                accu = {
                  ...accu,
                  [key]: formField.options.find(
                    (option: any) => option.label === order[key]
                  )?.label,
                };
              } else {
                accu = { ...accu, [key]: order?.[key] };
              }
              return accu;
            },
            {}
          );

          // Add expected delivery date
          // if (processedOrder.creationDate) {
          processedOrder.expectedDeliveryDate =
            this.deliveryDateService.getExpectedDeliveryDate(
              processedOrder.creationDate,
              processedOrder.status
            );
          // }

          return processedOrder;
        });
        this.dataSource.data = proccesedData;

        this.data.set({ res: proccesedData });
        this.orders.set(res as any[]);
        this.dataSource.sort.sort({
          id: 'creationDate',
          start: 'desc',
          disableClear: false,
        });
        // this.filterByDate(this.date.value);
      });
  }
  setMonthAndYear(
    normalizedMonthAndYear: Moment | Date,
    datepicker: MatDatepicker<Moment>
  ) {
    // Ensure normalizedMonthAndYear is a Moment object
    const momentMonthAndYear = moment.isMoment(normalizedMonthAndYear)
      ? normalizedMonthAndYear
      : moment(normalizedMonthAndYear);

    const ctrlValue = this.date.value ?? moment();
    ctrlValue.month(momentMonthAndYear.month());
    ctrlValue.year(momentMonthAndYear.year());
    this.date.setValue(ctrlValue);
    datepicker.close();
    // this.loadData();
    console.log('data', this.data());

    const newData = this.data();
    this.dataSource.data = newData.res.filter(
      (order: any) =>
        order.month === momentMonthAndYear.month() &&
        order.year === momentMonthAndYear.year()
    );
    console.log('Load with date', this.date.value);
  }
  onSelectChange(event: any) {
    // Add your logic here
  }

  toggleEdit(row: any, index: number) {
    if (this.editRowIndex === index) {
      this.editRowIndex = -1; // Close edit mode if already open
    } else {
      this.editRowIndex = index;
    }
    this.cdr.markForCheck();
  }

  isEditMode(index: number): boolean {
    return this.editRowIndex === index && this.isAdmin;
  }

  onStatusChange(event: MatSelectChange) {
    this.selectedStatus = event.value;
  }

  onSaveChanges(element: any, rowIndex: number) {
    this.toggleEdit(element, rowIndex);
    const { id, order, paymentStatus } = element;
    if (this.selectedStatus === 'rejected') {
      this.dialog
        .open(OrdersDialogComponent, {
          width: '300px',
        })
        .afterClosed()
        .subscribe((res) => {
          if (res) {
            this.updateOrder(
              element,
              id,
              order,
              paymentStatus,
              res.rejectionNote
            );
          }
        });
    } else {
      this.updateOrder(element, id, order, paymentStatus);
    }

    //TODO: ADD UPDATE ORDER STATUS API
  }

  private updateOrder(
    element: any,
    id: string,
    order: number,
    paymentStatus: string,
    rejectionNote?: string
  ) {
    this.http
      .post(httpRoutes.UPDATE_ORDER_STATUS, {
        id,
        order,
        paymentStatus,
        userId: element.userId,
        orderDetails: {
          תגובות: {
            author: (this.authService.user() as User).name,
            body: rejectionNote,
          },
        },
        status: this.selectedStatus,
        orderTotalPrice: element.orderTotalPrice,
      })
      .subscribe((res) => {
        if (res) {
          const newDataSource = this.dataSource.data.filter(
            (item) => item.id !== element.id
          );
          this.dataSource.data = newDataSource;
        }
      });
    this.selectedStatus = '';
  }

  navigateToOrder(element: any) {
    this.router.navigate([`/dashboard/ticket/${element.id}`]);
  }

  onSendEmailHandler(order: string) {
    this.dialog
      .open(SendEmailDialogComponent, {
        data: {
          order,
        },
        height: '400px',
        width: '400px',
      })
      .afterClosed()
      .subscribe((res) => {
        console.log(res);
      });
  }
  getElementTotalPrice(field: any) {
    const orderDetails = this.orders().find((order) => order.id === field.id);

    const price = Object.entries(field).reduce((sum: number, [_, value]) => {
      if (_ === 'creationDate') {
        return sum;
      }
      const formField = this.formFieldsArray.find(
        (_field) => _field.name === _
      );
      const option = formField?.options?.find(
        (option) => option.label === value
      );
      const price = option?.value || 0;

      if (price && typeof +price === 'number') {
        sum += Number(price) || 0;
      }
      return sum;
    }, 0);
    return Math.max(orderDetails.orderTotalPrice, price);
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

  getDeliveryDateClass(creationDate: string, status: string): string {
    return this.deliveryDateService.getDeliveryDateClass(creationDate, status);
  }

  filterByDate(selectedDate: Moment) {
    if (!selectedDate) {
      this.dataSource.data = this.orders();
      return;
    }
    const formattedSelectedDate = selectedDate.format('YYYY-MM-DD');
    this.dataSource.data = this.orders().filter((order) => {
      const orderDate = moment(order.creationDate).format('YYYY-MM-DD');
      return orderDate === formattedSelectedDate;
    });
  }
}
