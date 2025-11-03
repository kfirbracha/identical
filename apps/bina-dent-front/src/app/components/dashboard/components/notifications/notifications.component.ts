import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { Notification, User } from '@bina-dent-workspace';
import { httpRoutes } from '../../../../shared/http/http.routes';
import { HttpService } from '../../../../shared/http/http.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatTooltipModule,
  ],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.scss',
})
export class NotificationsComponent implements OnInit {
  private http = inject(HttpService);
  private authService = inject(AuthService);
  private router = inject(Router);

  public user = this.authService.user();
  public notifications = signal<Notification[]>([]);
  public unreadNotifications = signal<Notification[]>([]);
  public readNotifications = signal<Notification[]>([]);
  public isLoading = signal(true);
  public showReadNotifications = signal(false);
  public isRefreshing = signal(false);

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.isLoading.set(true);

    // טעינת כל הנוטיפיקציות
    this.http
      .post(httpRoutes.NOTIFICATIONS, {
        userId: (this.user as User)?.id || '',
      })
      .subscribe({
        next: (data: any) => {
          this.notifications.set(data.notifications || []);
          this.filterNotifications(data.notifications || []);
          this.isLoading.set(false);
          this.isRefreshing.set(false);

          // סימון כל הנוטיפיקציות כנקראו רק אם יש נוטיפיקציות שלא נקראו
          if (this.unreadNotifications().length > 0) {
            this.markAllAsRead();
          }
        },
        error: (error) => {
          console.error('Error loading notifications:', error);
          this.isLoading.set(false);
          this.isRefreshing.set(false);
        },
      });
  }

  filterNotifications(notifications: Notification[]): void {
    if (!notifications.length) return;
    const unread = notifications.filter((n) => !n.isRead);
    const read = notifications.filter((n) => n.isRead);

    this.unreadNotifications.set(unread);
    this.readNotifications.set(read);
  }

  markAllAsRead(): void {
    if (this.unreadNotifications().length > 0) {
      this.http
        .post(httpRoutes.MARK_NOTIFICATIONS_AS_READ, {
          userId: (this.user as User)?.id || '',
        })
        .subscribe({
          next: () => {
            console.log('All notifications marked as read');
          },
          error: (error) => {
            console.error('Error marking notifications as read:', error);
          },
        });
    }
  }

  markSingleAsRead(orderId: string): void {
    // עדכון מקומי של הנוטיפיקציה
    const notifications = this.notifications();
    const updatedNotifications = notifications.map((n) =>
      n.orderId === orderId ? { ...n, isRead: true } : n
    );
    this.notifications.set(updatedNotifications);
    this.filterNotifications(updatedNotifications);

    // שליחה לשרת
    this.http
      .post(httpRoutes.MARK_NOTIFICATIONS_AS_READ, {
        userId: (this.user as User)?.id || '',
        orderId: orderId,
      })
      .subscribe({
        next: () => {
          console.log('Notification marked as read');
        },
        error: (error: any) => {
          console.error('Error marking notification as read:', error);
          // חזרה למצב הקודם במקרה של שגיאה
          this.notifications.set(notifications);
          this.filterNotifications(notifications);
        },
      });
  }

  toggleReadNotifications(): void {
    this.showReadNotifications.set(!this.showReadNotifications());
  }

  refreshNotifications(): void {
    this.isRefreshing.set(true);
    this.loadNotifications();
  }

  getDisplayedNotifications(): Notification[] {
    if (this.showReadNotifications()) {
      return [...this.unreadNotifications(), ...this.readNotifications()];
    }
    return this.unreadNotifications();
  }

  formatDate(timestamp?: number): string {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleDateString('he-IL', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  getStatusColor(status: string): string {
    const statusColors: { [key: string]: string } = {
      pending: 'orange',
      inProgress: 'blue',
      completed: 'green',
      delayed: 'red',
      rejected: 'red',
      opened: 'purple',
    };
    return statusColors[status] || 'gray';
  }

  viewOrder(orderId: string): void {
    this.router.navigate(['dashboard/ticket', orderId], {
      // queryParams: { orderId: orderId },
    });
  }
}
