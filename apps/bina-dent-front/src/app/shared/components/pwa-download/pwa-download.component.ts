import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PwaService } from '../../services/pwa/pwa.service';

@Component({
  selector: 'app-pwa-download',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  template: `
    @if (!pwaService.isInstalled() && pwaService.isMobile()) {
    <button
      mat-button
      class="pwa-download-btn"
      (click)="installPwa()"
      [disabled]="isInstalling"
    >
      <mat-icon>download</mat-icon>
      {{ isInstalling ? 'מתקין...' : 'הורד לאפליקציה' }}
    </button>
    }
  `,
  styles: [
    `
      .pwa-download-btn {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border-radius: 25px;
        padding: 8px 16px;
        font-weight: 500;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
      }

      .pwa-download-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
      }

      .pwa-download-btn:disabled {
        opacity: 0.7;
        transform: none;
        box-shadow: 0 4px 15px rgba(102, 126, 234, 0.2);
      }

      .pwa-download-btn mat-icon {
        margin-left: 8px;
      }
    `,
  ],
})
export class PwaDownloadComponent {
  pwaService = inject(PwaService);
  private snackBar = inject(MatSnackBar);
  isInstalling = false;

  async installPwa() {
    this.isInstalling = true;

    try {
      const success = await this.pwaService.installPwa();

      if (success) {
        this.snackBar.open('האפליקציה הותקנה בהצלחה!', 'סגור', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
      } else {
        const message = this.pwaService.canInstall()
          ? 'ההתקנה בוטלה'
          : 'אם לא מופיע חלון התקנה, פתח תפריט כרום (⋮) ובחר "התקן אפליקציה"';
        this.snackBar.open(message, 'סגור', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
      }
    } catch (error) {
      this.snackBar.open('שגיאה בהתקנת האפליקציה', 'סגור', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
      });
    } finally {
      this.isInstalling = false;
    }
  }
}
