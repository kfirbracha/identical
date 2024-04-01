import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ViewChild,
} from '@angular/core';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { HttpService } from '../../../../shared/http/http.service';
@Component({
  selector: 'app-orders-quick-view',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatPaginatorModule],
  templateUrl: './orders-quick-view.component.html',
  styleUrl: './orders-quick-view.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersQuickViewComponent implements AfterViewInit {
  dataSource: MatTableDataSource<any> = new MatTableDataSource([
    'column1',
    'column2',
    'column3',
  ]);
  displayedColumns: string[] = ['column1', 'column2', 'column3']; // Adjust column names

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(private httpService: HttpService) {}

  ngAfterViewInit() {
    // this.dataSource = new MatTableDataSource();

    // Set up sorting
    // this.dataSource.sort = this.sort;

    // Set up pagination
    // this.dataSource.paginator = this.paginator;

    // Fetch initial data
    this.loadData();
  }

  loadData() {
    // this.httpService.post('orders/get-orders-by-status')
    // .fetchData(this.paginator.pageIndex, this.paginator.pageSize)
    // .subscribe((data) => {
    //   this.dataSource.data = data;
    // });
  }
}
