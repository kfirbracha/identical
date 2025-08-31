import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HttpService {
  constructor(private httpClient: HttpClient) {}

  public post<D, T>(url: string, data?: D, config?: any): Observable<T> {
    return this.httpClient
      .post<T>(url, data, config)
      .pipe(
        catchError((error: HttpErrorResponse) => this.handleError(error))
      ) as Observable<T>;
  }

  public get<T>(url: string, config?: any): Observable<T> {
    console.log('GET ');

    return this.httpClient
      .get(url, config)
      .pipe(
        catchError((error: HttpErrorResponse) => this.handleError(error))
      ) as Observable<T>;
  }

  public delete<T>(url: string, config?: any): Observable<T> {
    return this.httpClient
      .delete<T>(url, config)
      .pipe(
        catchError((error: HttpErrorResponse) => this.handleError(error))
      ) as Observable<T>;
  }

  private handleError(error: HttpErrorResponse) {
    return throwError(() => error);
  }
}
