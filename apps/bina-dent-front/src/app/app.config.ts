import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { AngularFireModule } from '@angular/fire/compat';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { httpInterceptor } from './shared/http/http.interceptor';

export const firebaseConfig = {
  apiKey: 'AIzaSyDM9J9Beu4S6AycEZflR3shsEj9Kgd0AX8',
  authDomain: 'dental-d4473.firebaseapp.com',
  projectId: 'dental-d4473',
  storageBucket: 'dental-d4473.appspot.com',
  messagingSenderId: '448219428395',
  appId: '1:448219428395:web:a312f53c6b4b74b0579c6e',
  measurementId: 'G-3BN9D9D3D7',
};
export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimations(),
    provideRouter(appRoutes),
    importProvidersFrom(AngularFireModule.initializeApp(firebaseConfig)),
    provideHttpClient(withInterceptors([httpInterceptor])),
    {
      provide: HTTP_INTERCEPTORS,
      useValue: httpInterceptor,
      multi: true,
    },
  ],
};
