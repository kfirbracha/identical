import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LoaderService {
  private isLoading = signal(false);
  private loadingCount = 0;

  showLoader() {
    this.loadingCount++;
    this.updateLoadingState();
  }

  hideLoader() {
    this.loadingCount--;
    if (this.loadingCount < 0) this.loadingCount = 0;
    this.updateLoadingState();
  }

  private updateLoadingState() {
    this.isLoading.set(this.loadingCount > 0);
  }

  toggleLoading() {
    // Deprecated but keeping for backward compatibility if used elsewhere manually
    if (this.isLoading()) {
      this.hideLoader();
    } else {
      this.showLoader();
    }
  }

  isLoading$() {
    return this.isLoading();
  }
}
