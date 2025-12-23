import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoaderService } from '../services/loader/loader.service';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const loaderService = inject(LoaderService);
  const skipLoader = req.headers.has('Skip-Loader');

  if (!skipLoader) {
    loaderService.showLoader();
  }
  // const baseUrl = 'http://localhost:3000/api/';

  // //PROD URL
  const baseUrl =
    'https://us-central1-dental-d4473.cloudfunctions.net/api/api/';

  let headers = req.headers;
  if (skipLoader) {
    headers = headers.delete('Skip-Loader');
  }

  const newreq = req.clone({
    url: baseUrl + req.url,
    withCredentials: true,
    headers,
  });

  return next(newreq).pipe(
    finalize(() => {
      if (!skipLoader) {
        loaderService.hideLoader();
      }
    })
  );
};
