import { HttpInterceptorFn } from '@angular/common/http';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const baseUrl = 'http://localhost:3000/api/';
  const newreq = req.clone({
    url: baseUrl + req.url,
    withCredentials: true,
  });
  console.log('interceptor');

  return next(newreq);
};
