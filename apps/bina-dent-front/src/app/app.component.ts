import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FloatingChatComponent } from './components/floating-chat/floating-chat.component';
import { LoaderComponent } from './components/loader/loader.component';
import { PwaService } from './shared/services/pwa/pwa.service';

@Component({
  standalone: true,
  imports: [RouterModule, LoaderComponent, FloatingChatComponent],
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  title = 'bina-dent-front';
  router = inject(Router);
  // Ensure PWA listeners are registered as early as possible
  private readonly pwaService = inject(PwaService);

  showChat = signal(false);
  ngOnInit(): void {
    this.router.events.subscribe({
      next: (route) => {
        console.log({ route });
        if (
          (route.type === 1 && route.url === '/auth') ||
          (route.type === 1 && route.url === '/')
        ) {
          this.showChat.set(false);
        } else {
          this.showChat.set(true);
        }
      },
    });
  }
}
