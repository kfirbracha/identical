import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { LoaderComponent } from './components/loader/loader.component';
import { PwaService } from './shared/services/pwa/pwa.service';

@Component({
  standalone: true,
  imports: [RouterModule, LoaderComponent],
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'bina-dent-front';
  // Ensure PWA listeners are registered as early as possible
  private readonly pwaService = inject(PwaService);
}
