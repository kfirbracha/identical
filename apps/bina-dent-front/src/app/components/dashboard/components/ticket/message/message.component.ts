import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { DomSanitizer } from '@angular/platform-browser';
import { User } from '@bina-dent-workspace';
import { AuthService } from '../../../../../shared/services/auth/auth.service';

@Component({
  selector: 'app-message',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './message.component.html',
  styleUrl: './message.component.scss',
})
export class MessageComponent implements OnInit {
  sanitizer = inject(DomSanitizer);
  private authService = inject(AuthService);
  private user = this.authService.user() as User;
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.sender.set(this.message!.sender === this.user.id);
    this.isAdmin.set(this.user.role === 'admin');
    this.cdr.markForCheck();
  }
  @Input() message?: {
    sender: string;
    content: string;
    image: string | null;
    imageType: string | null;
  };
  public sender = signal(false);
  public isAdmin = signal(false);
  sanitizeUrl() {
    return this.sanitizer.bypassSecurityTrustResourceUrl(this.message!.image!);
  }
}
