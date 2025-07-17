import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { User } from '@bina-dent-workspace';
import { firstValueFrom } from 'rxjs';
import { httpRoutes } from '../http/http.routes';
import { HttpService } from '../http/http.service';
import { AuthService } from '../services/auth/auth.service';

export const authGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const httpService = inject(HttpService);
  const router = inject(Router);

  const getAuth = await firstValueFrom(
    httpService.post<unknown, User | null>(httpRoutes.AUTH_STATUS)
  );

  console.log({ getAuth });

  if (!getAuth) {
    router.navigate(['/auth']);
  } else if (getAuth.isActive || getAuth.adminIsActive) {
    authService.user.set(getAuth);
    authService.currentSessionUserBalance.set(getAuth.balance!);
  } else {
    authService.logout();
    router.navigate(['/auth']);
  }
  return !!getAuth;
};
