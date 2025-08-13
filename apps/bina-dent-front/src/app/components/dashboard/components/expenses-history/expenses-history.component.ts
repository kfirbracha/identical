import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { User } from '@bina-dent-workspace';
import { ChartData, ChartOptions, ChartType } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';

interface ExpenseData {
  month: string;
  total: number;
  year: number;
  monthNumber: number;
}

interface ExpenseDetail {
  id: string;
  order: string;
  orderTotalPrice: number;
  creationDate: string;
  status: string;
  month: number;
  year: number;
  [key: string]: any;
}

@Component({
  selector: 'app-expenses-history',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    FormsModule,
    MatInputModule,
    MatProgressSpinnerModule,
    NgChartsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatTableModule,
    MatPaginatorModule,
    ReactiveFormsModule,
  ],
  templateUrl: './expenses-history.component.html',
  styleUrl: './expenses-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpensesHistoryComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  private http = inject(HttpService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();

  public user = this.authService.user() as User;

  // Data signals
  public expensesData = signal<ExpenseData[]>([]);
  public expensesDetails = signal<ExpenseDetail[]>([]);
  public filteredExpensesDetails = signal<ExpenseDetail[]>([]);
  public isLoading = signal(false);
  public showDiagram = signal(false);

  // Search and filter controls
  public searchControl = new FormControl('');
  public monthFilter = new FormControl<number | null>(null);
  public yearFilter = new FormControl<number | null>(null);
  public sortByMonth = new FormControl<'asc' | 'desc' | null>(null);

  // Pagination
  public pageSize = 10;
  public pageIndex = 0;
  public totalItems = 0;

  // Chart properties
  public barChartType: ChartType = 'bar';
  public barChartOptions: ChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        callbacks: {
          label: function (context: any) {
            return `${context.parsed.y.toLocaleString()} ₪`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: '#00fff7',
          font: { weight: 'bold' },
        },
      },
      y: {
        grid: { color: 'rgba(0,255,247,0.1)' },
        ticks: {
          color: '#00fff7',
          font: { weight: 'bold' },
          callback: function (value: any) {
            return value + ' ₪';
          },
        },
      },
    },
    animation: {
      duration: 2000,
      easing: 'easeOutQuart',
    },
  };

  // Table columns
  public displayedColumns: string[] = [
    'order',
    'orderTotalPrice',
    'creationDate',
    'status',
    'month',
    'year',
  ];

  ngOnInit(): void {
    this.setupSearchFilters();
    this.loadExpensesData();
    console.log('init expenses');
  }

  ngAfterViewInit(): void {
    // Show diagram after a short delay to ensure data is loaded
    setTimeout(() => {
      this.showDiagram.set(true);
    }, 1000);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSearchFilters(): void {
    // Search filter
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyFilters();
      });

    // Month filter
    this.monthFilter.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyFilters();
      });

    // Year filter
    this.yearFilter.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyFilters();
      });

    // Sort by month filter
    this.sortByMonth.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyFilters();
      });
  }

  private loadExpensesData(): void {
    this.isLoading.set(true);

    this.http
      .post<{ user: string }, any[]>(httpRoutes.GET_ALL_EXPENSES_HISTORY, {
        user: this.user.id,
      })
      .subscribe({
        next: (data: any[]) => {
          console.log({ data });
          const process = data.reduce((acc: any, item: any) => {
            console.log({ item });

            const isMonthExist = acc.findIndex(
              (accItem: any) =>
                accItem?.month === item?.month && accItem?.year === item?.year
            );
            console.log({ isMonthExist });
            if (isMonthExist === -1) {
              console.log('push');
              acc.push({ ...item, amount: Number(item?.amount) });
            } else {
              acc[isMonthExist].amount += item?.amount;
            }
            return acc;
          }, []);
          console.log({ process });
          // Process the data to match the expected format
          const processedData = process.map((item: any) => ({
            month: item.month,
            total: item.amount,
            year: item.year,
            monthNumber: item.month,
          }));

          console.log({ processedData });

          this.expensesData.set(processedData);
          this.isLoading.set(false);
          this.loadExpensesDetails();
        },
        error: (error: any) => {
          console.error('Error loading expenses data:', error);
          this.isLoading.set(false);
        },
      });
  }

  private loadExpensesDetails(): void {
    // Load detailed expenses data for the table
    this.http
      .post<{ id: string }, any[]>(httpRoutes.FETCH_ORDERS, {
        id: this.user.id,
      })
      .subscribe({
        next: (orders: any[]) => {
          console.log('orders', orders);

          // Process orders to extract expense details
          const expenseDetails = Object.keys(orders)
            .map((key) => orders[key as any])
            .flatMap((orderGroup) => Object.values(orderGroup).flat())
            .map((order: any) => ({
              id: order.id,
              order: order.order || order.ticket,
              orderTotalPrice: Number(+order.orderTotalPrice) || 0,
              creationDate: order.creationDate,
              status: order.status,
              month: Number(order.month) || 1,
              year: Number(order.year) || new Date().getFullYear(),
              ...order,
            }));

          this.expensesDetails.set(expenseDetails);
          this.applyFilters();
          this.isLoading.set(false);
        },
        error: (error: any) => {
          console.error('Error loading expenses details:', error);
          this.isLoading.set(false);
        },
      });
  }

  private applyFilters(): void {
    let filtered = this.expensesDetails();

    // Apply search filter
    const searchTerm = this.searchControl.value?.toLowerCase();
    if (searchTerm) {
      filtered = filtered.filter((expense) => {
        console.log({ expense });

        return (
          expense.order?.toString()?.includes(searchTerm) ||
          expense.status?.includes(searchTerm) ||
          expense.orderTotalPrice?.toString()?.includes(searchTerm)
        );
      });
    }

    // Apply month filter
    const selectedMonth = this.monthFilter.value;
    if (selectedMonth) {
      filtered = filtered.filter((expense) => expense.month === selectedMonth);
    }

    // Apply year filter
    const selectedYear = this.yearFilter.value;
    if (selectedYear) {
      filtered = filtered.filter((expense) => expense.year === selectedYear);
    }

    // Apply sorting by month
    const sortDirection = this.sortByMonth.value;
    if (sortDirection) {
      filtered = filtered.sort((a, b) => {
        // First sort by year, then by month
        if (a.year !== b.year) {
          return sortDirection === 'asc' ? a.year - b.year : b.year - a.year;
        }
        return sortDirection === 'asc' ? a.month - b.month : b.month - a.month;
      });
    }

    this.filteredExpensesDetails.set(filtered);
    this.totalItems = filtered.length;
    this.pageIndex = 0; // Reset to first page when filtering
    this.cdr.detectChanges();
  }

  public onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
  }

  public getPaginatedExpenses(): ExpenseDetail[] {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    console.log(this.filteredExpensesDetails());

    return this.filteredExpensesDetails().slice(startIndex, endIndex);
  }

  public get barChartData(): ChartData<'bar'> {
    const data = this.expensesData();
    console.log('data', data);
    return {
      labels: data.map((item) => this.getMonthName(item.monthNumber)),
      datasets: [
        {
          data: data.map((item) => item.total),
          backgroundColor: '#00fff7',
          borderRadius: 8,
          barPercentage: 0.6,
        },
      ],
    };
  }

  public getMonthOptions(): { value: number; label: string }[] {
    const months = [
      { value: 1, label: 'ינואר' },
      { value: 2, label: 'פברואר' },
      { value: 3, label: 'מרץ' },
      { value: 4, label: 'אפריל' },
      { value: 5, label: 'מאי' },
      { value: 6, label: 'יוני' },
      { value: 7, label: 'יולי' },
      { value: 8, label: 'אוגוסט' },
      { value: 9, label: 'ספטמבר' },
      { value: 10, label: 'אוקטובר' },
      { value: 11, label: 'נובמבר' },
      { value: 12, label: 'דצמבר' },
    ];
    return months;
  }

  public getYearOptions(): number[] {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear; i >= currentYear - 5; i--) {
      years.push(i);
    }
    return years;
  }

  public clearFilters(): void {
    this.searchControl.setValue('');
    this.monthFilter.setValue(null);
    this.yearFilter.setValue(null);
    this.sortByMonth.setValue(null);
  }

  public getTotalExpenses(): number {
    const sum = this.expensesData().reduce((sum, item) => sum + item.total, 0);
    console.log('sum', sum);
    return Number(sum);
  }

  public getMonthName(monthNumber: number): string {
    const monthOption = this.getMonthOptions().find(
      (m) => m.value === monthNumber
    );
    return monthOption?.label || monthNumber.toString();
  }
}
