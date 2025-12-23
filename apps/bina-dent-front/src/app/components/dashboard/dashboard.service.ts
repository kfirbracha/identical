import { Injectable, WritableSignal, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  status: WritableSignal<string | undefined> = signal(undefined);
  balanceAnimationShown = signal(false);
  homeLoaded = signal(false);
}
