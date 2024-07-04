import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { User } from '@bina-dent-workspace';
import { AuthService } from '../../../../../shared/services/auth/auth.service';

@Component({
  selector: 'app-balance-charging-history',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  templateUrl: './balance-charging-history.component.html',
  styleUrl: './balance-charging-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BalanceChargingHistoryComponent {
  private authService = inject(AuthService);
  public user = this.authService.user() as User;
}
