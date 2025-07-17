import { Injectable, WritableSignal, inject, signal } from '@angular/core';
import { User } from '@bina-dent-workspace';
import { httpRoutes } from '../../http/http.routes';
import { HttpService } from '../../http/http.service';
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  isAuth = signal(false);
  user: WritableSignal<User | ''> = signal('');
  currentSessionUserBalance = signal(0);
  private httpService = inject(HttpService);

  logout() {
    this.httpService.post(httpRoutes.LOGOUT).subscribe(() => {
      this.isAuth.set(false);
      this.user.set('');
    });
  }
}
