import { inject, Injectable } from '@angular/core';
import { getApps, initializeApp } from 'firebase/app';
import {
  getMessaging,
  getToken,
  isSupported,
  Messaging,
} from 'firebase/messaging';
import { firstValueFrom } from 'rxjs';
import { firebaseConfig } from '../../../app.config';
import { httpRoutes } from '../../http/http.routes';
import { HttpService } from '../../http/http.service';
import { AuthService } from '../auth/auth.service';

@Injectable({ providedIn: 'root' })
export class PushNotificationsService {
  private http = inject(HttpService);
  private auth = inject(AuthService);
  private messaging: Messaging | null = null;

  private readonly vapidKey =
    'BEulwqJDRa4qGGcxeBRPY0b2oR4Bnwnsx2HXVlo_vCWQyjuFJYZ9kmX9xecj3rz8EXGgVBTCUl2h-9T9U6Ebigg';

  async initAndRegister(): Promise<void> {
    try {
      if (!(await isSupported())) return;
      if (!('serviceWorker' in navigator)) return;

      const registration = await navigator.serviceWorker.register(
        '/firebase-messaging-sw.js'
      );
      if (!getApps().length) {
        initializeApp(firebaseConfig);
      }
      this.messaging = getMessaging();

      const permission = await Notification.requestPermission();
      if (permission !== 'granted') return;

      const token = await getToken(this.messaging, {
        vapidKey: this.vapidKey,
        serviceWorkerRegistration: registration,
      });

      if (!token) {
        console.warn('[Push] No token returned from getToken');
        return;
      }

      const user = this.auth.user();
      if (!user || typeof user === 'string') return;
      console.log(
        '[Push] Registering FCM token',
        token.substring(0, 8) + '...'
      );
      await firstValueFrom(
        this.http.post(httpRoutes.REGISTER_FCM_TOKEN, {
          userId: user.id,
          token,
        })
      );
    } catch (err) {
      console.error('[Push] Registration error', err);
    }
  }
}
