import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { User } from '@bina-dent-workspace';
import { AuthService } from '../../services/auth/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authservice = inject(AuthService);

  return (authservice.user() as User)?.role === 'admin';
};
