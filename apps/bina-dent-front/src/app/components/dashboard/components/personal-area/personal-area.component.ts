import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterModule } from '@angular/router';
import { User } from '@bina-dent-workspace';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { BalanceChargingHistoryComponent } from './balance-charging-history/balance-charging-history.component';
import { BalancePaperHistoryComponent } from './balance-paper-history/balance-paper-history.component';
import { LoadBalanceComponent } from './load-balance/load-balance.component';
// import { httpRoutes } from 'apps/bina-dent-front/src/app/shared/http/http.routes';

@Component({
  selector: 'app-personal-area',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    RouterModule,
    LoadBalanceComponent,
    BalancePaperHistoryComponent,
    BalanceChargingHistoryComponent,
  ],
  templateUrl: './personal-area.component.html',
  styleUrl: './personal-area.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonalAreaComponent {
  private http = inject(HttpService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  loadBalanceWindow = signal(false);
  user = this.authService.user() as User;
  papersHistoryWindow = signal(false);
  chargingHistoryWindow = signal(false);
  handleNewOrderClick() {
    this.router.navigate(['/dashboard/create-order']);
  }
  handleNewLoadBalancigClick() {
    this.loadBalanceWindow.set(!this.loadBalanceWindow());
    this.chargingHistoryWindow.set(false);
    this.papersHistoryWindow.set(false);
    this.cdr.markForCheck();
  }

  handleShowChargingHistoryClick() {
    this.chargingHistoryWindow.set(!this.chargingHistoryWindow());
    this.loadBalanceWindow.set(false);
    this.papersHistoryWindow.set(false);
    this.cdr.markForCheck();
  }

  handlePapersHistoryClick() {
    this.papersHistoryWindow.set(!this.papersHistoryWindow());
    this.loadBalanceWindow.set(false);
    this.chargingHistoryWindow.set(false);
    this.cdr.markForCheck();
  }
}
