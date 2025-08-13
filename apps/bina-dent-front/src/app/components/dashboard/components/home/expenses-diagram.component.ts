import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  signal,
  SimpleChanges,
} from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ChartData, ChartOptions, ChartType } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';

@Component({
  selector: 'app-expenses-diagram',
  standalone: true,
  imports: [CommonModule, NgChartsModule, RouterModule],
  template: `
    <div class="expenses-diagram-container" (click)="onDiagramClick()">
      <h3 class="diagram-title">הוצאות 4 חודשים אחרונים</h3>
      <ng-container *ngIf="showDiagram(); else loading">
        <canvas
          baseChart
          [data]="barChartData"
          [options]="barChartOptions"
          [type]="barChartType"
          [height]="300"
          [width]="600"
          class="expenses-bar-chart"
        ></canvas>
      </ng-container>
      <ng-template #loading>
        <div class="loading-placeholder">טוען נתונים...</div>
      </ng-template>
    </div>
  `,
  styleUrl: './expenses-diagram.component.scss',
})
export class ExpensesDiagramComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @Input() expenses: number[] = [0, 0, 0, 0];
  @Input() months: string[] = ['', '', '', ''];
  showDiagram = signal(false);
  private router = inject(Router);
  private retryCount = 0;
  private readonly maxRetries = 10; // Maximum 10 retries
  private readonly retryInterval = 500; // 500ms between retries
  private isPolling = false; // Flag to prevent multiple polling instances
  private pollingTimeout?: number; // Store timeout reference for cleanup

  // Cache the chart data to prevent unnecessary re-renders
  private _barChartData: ChartData<'bar' | 'line'> | null = null;

  public barChartType: ChartType = 'bar';
  public barChartOptions: ChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: '#00fff7',
          font: { weight: 'bold' },
          // No callback here!
        },
      },
      y: {
        grid: { color: 'rgba(0,255,247,0.1)' },
        ticks: { color: '#00fff7', font: { weight: 'bold' } },
      },
    },
    animation: {
      duration: 2000, // Increased from 1000ms to 2000ms for slower animation
      easing: 'easeOutQuart', // Smooth easing
    },
  };

  ngAfterViewInit(): void {
    console.log('ngAfterViewInit');
    // Start checking for valid data immediately
    setTimeout(() => {
      this.checkForValidData();
    }, 3000);
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Only update chart data if expenses or months inputs actually changed
    if (changes['expenses'] || changes['months']) {
      this._barChartData = null; // Invalidate cache
      console.log('Inputs changed, invalidating chart data cache');
    }
  }

  private checkForValidData() {
    // Prevent multiple polling instances
    if (this.isPolling) {
      return;
    }

    this.isPolling = true;

    if (this.hasValidData) {
      this.showDiagram.set(true);
      this.isPolling = false; // Stop polling
      console.log('Data is valid, showing diagram');
    } else if (this.retryCount < this.maxRetries) {
      this.retryCount++;
      console.log(
        `Data not ready yet, retry ${this.retryCount}/${this.maxRetries}`
      );
      this.pollingTimeout = window.setTimeout(() => {
        this.isPolling = false; // Reset flag before next check
        this.checkForValidData();
      }, this.retryInterval);
    } else {
      this.showDiagram.set(true);
      this.isPolling = false; // Stop polling
      console.log('Max retries reached, showing diagram anyway');
    }
  }

  // Cleanup method to stop polling
  private stopPolling() {
    if (this.pollingTimeout) {
      clearTimeout(this.pollingTimeout);
      this.pollingTimeout = undefined;
    }
    this.isPolling = false;
  }

  // Public method to pause polling
  public pausePolling() {
    this.stopPolling();
    console.log('Polling paused');
  }

  // Public method to resume polling
  public resumePolling() {
    if (!this.showDiagram()) {
      this.retryCount = 0; // Reset retry count
      this.checkForValidData();
      console.log('Polling resumed');
    }
  }

  // Public method to force show diagram
  public forceShowDiagram() {
    this.stopPolling();
    this.showDiagram.set(true);
    console.log('Diagram forced to show');
  }

  // Override ngOnDestroy to clean up timeouts
  ngOnDestroy() {
    this.stopPolling();
  }

  get barChartData(): ChartData<'bar' | 'line'> {
    // Return cached data if available
    if (this._barChartData) {
      return this._barChartData;
    }

    // Create new chart data and cache it
    this._barChartData = {
      labels: this.months.map((month, index) => [
        month,
        this.expenses[index].toString() + ' ₪',
      ]),
      datasets: [
        {
          data: this.expenses,
          backgroundColor: '#00fff7',
          borderRadius: 8,
          barPercentage: 0.6,
          type: 'bar', // Explicitly set type for clarity
        },
        {
          data: this.expenses.map((expense) => expense + 2000),
          type: 'line',
          borderColor: '#00fff7', // Choose a contrasting color for the line
          backgroundColor: '#00fff7',
          pointBackgroundColor: '#00fff7',
          pointBorderColor: '#00fff7',
          hoverBackgroundColor: 'transparent',
          pointRadius: 0,
          pointHoverRadius: 0,
          pointHoverBorderWidth: 0,
          pointHoverBorderColor: 'transparent',
          pointHoverBackgroundColor: 'transparent',
          spanGaps: true,

          fill: false,
          tension: 0.4, // Smooth the line
          order: 1, // Draw on top of bars
        },
      ],
    };

    console.log('Chart data created and cached');
    return this._barChartData;
  }

  get hasValidData(): boolean {
    const validaData =
      Array.isArray(this.expenses) &&
      Array.isArray(this.months) &&
      this.expenses.length === 4 &&
      this.months.length === 4 &&
      this.expenses.some((e) => e !== 0) &&
      this.months.some((m) => m !== '');
    console.log('validataData', validaData);
    return validaData;
  }

  onDiagramClick() {
    this.router.navigate(['dashboard/expenses-history']);
  }
}
