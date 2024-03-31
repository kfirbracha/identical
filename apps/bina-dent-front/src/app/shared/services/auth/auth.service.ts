import { Injectable, WritableSignal, signal } from '@angular/core';
import { User } from '@bina-dent-workspace/interfaces';
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  isAuth = signal(false);
  user: WritableSignal<User | ''> = signal('');
}
