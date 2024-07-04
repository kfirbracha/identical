import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { User } from '@bina-dent-workspace';
import { AuthService } from '../../../../../shared/services/auth/auth.service';

@Component({
  selector: 'app-balance-paper-history',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  templateUrl: './balance-paper-history.component.html',
  styleUrl: './balance-paper-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BalancePaperHistoryComponent {
  private authService = inject(AuthService);
  public user = this.authService.user() as User;
}
