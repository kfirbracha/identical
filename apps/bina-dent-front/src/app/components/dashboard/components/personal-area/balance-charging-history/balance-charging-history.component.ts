import { CommonModule, formatDate } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { User } from '@bina-dent-workspace';
import { AuthService } from '../../../../../shared/services/auth/auth.service';

@Component({
  selector: 'app-balance-charging-history',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
  ],
  templateUrl: './balance-charging-history.component.html',
  styleUrl: './balance-charging-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BalanceChargingHistoryComponent {
  private authService = inject(AuthService);
  public user = this.authService.user() as User;

  public search = signal('');

  public filteredBalanceArray = computed(() => {
    const items = this.user?.balanceArray ?? [];
    const query = this.search().toLowerCase().trim();
    if (!query) {
      return items;
    }
    return items.filter((item) => {
      const formattedDate = formatDate(item.date, 'dd/MM/yyyy HH:mm', 'en-US');
      const dateText = formattedDate.toLowerCase();
      const amountText = String(item.amount).toLowerCase();
      return dateText.includes(query) || amountText.includes(query);
    });
  });

  public getPercentage(amount: number): number {
    const maxAmount = 6000;
    const percentage = (amount / maxAmount) * 100;
    return Math.min(Math.round(percentage), 100);
  }
}
