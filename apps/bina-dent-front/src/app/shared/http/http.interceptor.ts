import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoaderService } from '../services/loader/loader.service';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const loaderService = inject(LoaderService);
  loaderService.toggleLoading();
  const baseUrl = 'http://localhost:3000/api/';

  // //PROD URL
  // const baseUrl =
  //   'https://us-central1-dental-d4473.cloudfunctions.net/api/api/';

  const newreq = req.clone({
    url: baseUrl + req.url,
    withCredentials: true,
  });

  return next(newreq).pipe(finalize(() => loaderService.toggleLoading()));
};
