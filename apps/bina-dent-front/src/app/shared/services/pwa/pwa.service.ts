import { Injectable, NgZone, inject, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class PwaService {
  private deferredPrompt: any;
  public canInstall = signal(false);
  public isInstalled = signal(false);

  private readonly ngZone = inject(NgZone);

  constructor() {
    this.initializePwa();
  }

  private initializePwa() {
    // Listen for the beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e) => {
      this.ngZone.run(() => {
        // Prevent the mini-infobar from appearing on mobile
        e.preventDefault();
        // Stash the event so it can be triggered later
        this.deferredPrompt = e;
        // Update UI to notify the user they can install the PWA
        this.canInstall.set(true);
      });
    });

    // Listen for the appinstalled event
    window.addEventListener('appinstalled', () => {
      this.ngZone.run(() => {
        // Hide the app-provided install promotion
        this.canInstall.set(false);
        this.isInstalled.set(true);
        // Clear the deferredPrompt so it can be garbage collected
        this.deferredPrompt = null;
        // Optionally, send analytics event to track successful installs
        console.log('PWA was installed');
      });
    });

    // Check if the app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      this.ngZone.run(() => this.isInstalled.set(true));
    }
  }

  async installPwa(): Promise<boolean> {
    if (!this.deferredPrompt) {
      console.log('No installation prompt available');
      return false;
    }

    try {
      // Show the install prompt
      this.deferredPrompt.prompt();

      // Wait for the user to respond to the prompt
      const { outcome } = await this.deferredPrompt.userChoice;

      // Clear the deferredPrompt for the next time
      this.deferredPrompt = null;

      if (outcome === 'accepted') {
        console.log('User accepted the install prompt');
        this.canInstall.set(false);
        return true;
      } else {
        console.log('User dismissed the install prompt');
        return false;
      }
    } catch (error) {
      console.error('Error during PWA installation:', error);
      return false;
    }
  }

  // Check if the app is running in standalone mode (installed)
  isStandalone(): boolean {
    return window.matchMedia('(display-mode: standalone)').matches;
  }

  // Check if the app is running on a mobile device
  isMobile(): boolean {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  }
}
