import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterModule } from '@angular/router';
import { User } from '@bina-dent-workspace';
import { AuthService } from '../../shared/services/auth/auth.service';
import { LocalstorageService } from './../../shared/services/localstorage/localstorage.service';
import { DashboardService } from './dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    RouterModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private router = inject(Router);
  private localStorageService = inject(LocalstorageService);
  private authService = inject(AuthService);
  private dashboardService = inject(DashboardService);
  user = this.authService.user() as User;

  onLogoClick() {
    this.localStorageService.clearOrderType();
    this.router.navigate(['/dashboard']);
  }
  handlePersonalAreaClick() {
    this.router.navigate(['/dashboard/personal-area']);
  }

  handleClientsClick() {
    this.router.navigate(['/dashboard/clients']);
  }

  handleImageChatAdminClick() {
    this.router.navigate(['/dashboard/image-chat-admin']);
  }

  handleOrdersClick() {
    this.router.navigate(['/dashboard/orders-status']);
  }

  handleExpensesHistoryClick() {
    this.router.navigate(['/dashboard/expenses-history']);
  }

  handleNotificationsClick() {
    this.router.navigate(['/dashboard/notifications']);
  }

  handlerAllOrdersClick() {
    this.dashboardService.status.set(undefined);
    if (
      this.router.url.includes('/dashboard/orders') &&
      !this.router.url.includes('status')
    ) {
      window.location.reload();
    } else this.router.navigate(['/dashboard/orders']);
  }

  redirectToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  handleImageChatClick() {
    this.router.navigate(['/image-chat']);
  }

  handleImageChatClientClick() {
    this.router.navigate(['/dashboard/image-chat-client']);
  }

  handleAiAgentClick() {
    this.router.navigate(['/dashboard/ai-agent']);
  }

  handleLogoutClick() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
