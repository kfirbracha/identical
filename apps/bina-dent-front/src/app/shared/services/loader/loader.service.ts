import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LoaderService {
  private isLoading = signal(false);

  toggleLoading() {
    this.isLoading.set(!this.isLoading());
  }

  isLoading$() {
    return this.isLoading();
  }
}
