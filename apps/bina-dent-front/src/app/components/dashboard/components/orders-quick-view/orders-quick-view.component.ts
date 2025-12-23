import { CommonModule, DatePipe } from '@angular/common';
import { firstValueFrom } from 'rxjs';

import { HttpHeaders } from '@angular/common/http';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ViewChild,
  inject,
} from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideMomentDateAdapter } from '@angular/material-moment-adapter';
import { MatNativeDateModule } from '@angular/material/core';
import {
  MatDatepicker,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import {
  MatPaginator,
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { User } from '@bina-dent-workspace';
import moment, { Moment } from 'moment';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { FormField } from '../../../../shared/interfaces/form-field.interface';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { DeliveryDateService } from '../../../../shared/services/delivery-date/delivery-date.service';
import { DashboardService } from '../../dashboard.service';
export const MY_FORMATS = {
  parse: {
    dateInput: 'MM/YYYY',
  },
  display: {
    dateInput: 'MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};
@Component({
  selector: 'app-orders-quick-view',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatDatepickerModule,
    MatInputModule,
    FormsModule,
    ReactiveFormsModule,
    MatNativeDateModule,
    MatIconModule,
  ],
  providers: [provideMomentDateAdapter(MY_FORMATS), DatePipe],
  templateUrl: './orders-quick-view.component.html',
  styleUrl: './orders-quick-view.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersQuickViewComponent implements AfterViewInit {
  date = new FormControl();
  private datePipe = inject(DatePipe);
  dataSource = new MatTableDataSource<any>();
  length = 0;
  displayedColumns: string[] = [
    'ticket',
    'paymentStatus',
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
    'status',
    'expectedDeliveryDate',
    'orderTotalPrice',
  ]; // Include 'id' column

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  private httpService = inject(HttpService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private formFieldsArray: FormField[] = [];
  private deliveryDateService = inject(DeliveryDateService);
  private dashboardService = inject(DashboardService);
  ngAfterViewInit() {
    console.log('Moments?? ');

    console.log('Moment:', moment);

    // Fetch initial data
    const ctrlValue = moment();
    console.log({ ctrlValue });

    this.date.setValue(ctrlValue);
    console.log({ date: this.date.value });

    setTimeout(() => {
      this.loadData();
    }, 1000);
  }
  get skipLoaderHeader() {
    if (this.dashboardService.homeLoaded()) {
      return { headers: new HttpHeaders().set('Skip-Loader', 'true') };
    }
    return {};
  }
  async loadData(
    pageSize = 5,
    pageIndex = 0,
    previousPageIndex = 0,
    id?: string
  ) {
    const formFields = await firstValueFrom(
      this.httpService.post(httpRoutes.FORM_FIELDS, {}, this.skipLoaderHeader)
    ).then((res) => res);
    this.formFieldsArray = formFields as FormField[];
    this.httpService
      .post(
        httpRoutes.QUICK_VIEW_DATA,
        {
          pageSize,
          pageIndex,
          previousPageIndex,
          userid:
            (this.authService.user() as User).role === 'admin'
              ? null
              : (this.authService.user() as User).id,
          id,
          month: this.date.value ? this.date.value?.month() + 1 : undefined,
          year: this.date.value?.year() ?? undefined,
        },
        this.skipLoaderHeader
      )
      .subscribe((res) => {
        this.dataSource.data = (res as any).docs.map((order: any) => {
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
          if (processedOrder.creationDate) {
            processedOrder.expectedDeliveryDate =
              this.deliveryDateService.getExpectedDeliveryDate(
                processedOrder.creationDate,
                processedOrder.status
              );
          }

          return processedOrder;
        });
        this.length = (res as any).length;
        this.dataSource.sort = this.sort;
        this.paginator.length = (res as any).length;
        this.dataSource.paginator = this.paginator;
      });
  }

  onSort($event: PageEvent) {
    this.loadData(
      $event.pageSize,
      $event.pageIndex,
      $event.previousPageIndex,
      $event.previousPageIndex && $event.pageIndex > $event?.previousPageIndex
        ? this.dataSource.data[this.dataSource.data.length - 1].id
        : this.dataSource.data[0].id
    );
  }

  setMonthAndYear(
    normalizedMonthAndYear: Moment,
    datepicker: MatDatepicker<Moment>
  ) {
    const ctrlValue = this.date.value ?? moment();
    ctrlValue.month(normalizedMonthAndYear.month());
    ctrlValue.year(normalizedMonthAndYear.year());
    this.date.setValue(ctrlValue);
    datepicker.close();
    this.loadData();
  }

  handleTicketNavigation(ticket: any) {
    console.log(ticket);
    this.router.navigate(['/dashboard/ticket', ticket.id]);
  }

  getElementTotalPrice(field: any) {
    return Object.entries(field).reduce((sum: number, [_, value]) => {
      if (_ === 'creationDate') {
        return sum;
      }
      const formField = this.formFieldsArray.find((field) => field.name === _);
      const option = formField?.options?.find(
        (option) => option.label === value
      );
      const price = option?.value;

      if (price && typeof +price === 'number') {
        sum += Number(price) || 0;
      }
      return sum;
    }, 0);
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataSource.filter = filterValue;
    this.dataSource.filterPredicate = (data: any, filter: string) => {
      const ticketMatch = data.ticket.toLowerCase().includes(filter);
      const dateMatch = this.datePipe
        .transform(data.creationDate, 'dd/MM/yyyy')
        ?.includes(filter);
      return ticketMatch || dateMatch;
    };
  }

  getDeliveryDateClass(creationDate: string, status: string): string {
    return this.deliveryDateService.getDeliveryDateClass(creationDate, status);
  }
}
