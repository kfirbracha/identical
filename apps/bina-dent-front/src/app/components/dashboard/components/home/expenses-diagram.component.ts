import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ChartData, ChartOptions, ChartType } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';

@Component({
  selector: 'app-expenses-diagram',
  standalone: true,
  imports: [CommonModule, NgChartsModule],
  template: `
    <div class="expenses-diagram-container">
      <h3 class="diagram-title">הוצאות 4 חודשים אחרונים</h3>
      <ng-container *ngIf="hasValidData; else loading">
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
export class ExpensesDiagramComponent {
  @Input() expenses: number[] = [0, 0, 0, 0];
  @Input() months: string[] = ['', '', '', ''];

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
  };

  get barChartData(): ChartData<'bar' | 'line'> {
    return {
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
}
