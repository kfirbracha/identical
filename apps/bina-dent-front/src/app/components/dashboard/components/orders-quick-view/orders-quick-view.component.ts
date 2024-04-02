import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ViewChild,
  WritableSignal,
  inject,
} from '@angular/core';
import {
  MatPaginator,
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { User } from '@bina-dent-workspace';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';
@Component({
  selector: 'app-orders-quick-view',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatPaginatorModule, MatSortModule],
  templateUrl: './orders-quick-view.component.html',
  styleUrl: './orders-quick-view.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersQuickViewComponent implements AfterViewInit {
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

    'orderTotalPrice',
  ]; // Include 'id' column

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  private httpService = inject(HttpService);
  private authService = inject(AuthService);
  ngAfterViewInit() {
    // Fetch initial data
    this.loadData();
  }

  loadData(pageSize = 5, pageIndex = 0, previousPageIndex = 0, id?: string) {
    const user = (this.authService.user as WritableSignal<User>)();
    this.httpService
      .post(httpRoutes.QUICK_VIEW_DATA, {
        pageSize,
        pageIndex,
        previousPageIndex,
        userid:
          (this.authService.user() as User).role === 'admin'
            ? null
            : (this.authService.user() as User).id,
        id,
      })
      .subscribe((res) => {
        this.dataSource.data = (res as any).docs;
        this.length = (res as any).length;
        this.dataSource.sort = this.sort;
        this.paginator.length = (res as any).length;
      });
  }

  onSort($event: PageEvent) {
    console.log(this.dataSource.data);
    console.log(this.dataSource.data[this.dataSource.data.length - 1].id);
    console.log(
      !!$event.previousPageIndex && $event.pageIndex < $event?.previousPageIndex
        ? this.dataSource.data[this.dataSource.data.length - 1].id
        : this.dataSource.data[0].id
    );

    console.log(
      !!$event.previousPageIndex && $event.pageIndex > $event?.previousPageIndex
        ? this.dataSource.data[this.dataSource.data.length - 1].id
        : this.dataSource.data[0].id
    );

    this.loadData(
      $event.pageSize,
      $event.pageIndex,
      $event.previousPageIndex,
      $event.previousPageIndex && $event.pageIndex > $event?.previousPageIndex
        ? this.dataSource.data[this.dataSource.data.length - 1].id
        : this.dataSource.data[0].id
    );
  }
}
