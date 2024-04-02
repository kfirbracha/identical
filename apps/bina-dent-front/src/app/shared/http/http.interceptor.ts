import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoaderService } from '../services/loader/loader.service';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const loaderService = inject(LoaderService);
  loaderService.toggleLoading();
  const baseUrl = 'http://localhost:3000/api/';
  const newreq = req.clone({
    url: baseUrl + req.url,
    withCredentials: true,
  });
  console.log('interceptor');

  return next(newreq).pipe(finalize(() => loaderService.toggleLoading()));
};
