import { Injectable, effect, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor() {
    effect(() => {
      if (this.isAuthenticated()) {
        console.log('REDIRECT TO AUTH PAGE');
      }
    });
  }

  private _isAuthenticated = signal(false);

  public isAuthenticated(): boolean {
    return this._isAuthenticated();
  }

  public changeAuthState(isAuthenticated: boolean) {
    this._isAuthenticated.set(isAuthenticated);
  }
}
