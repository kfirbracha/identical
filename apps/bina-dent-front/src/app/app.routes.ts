import { Route } from '@angular/router';
import { ImageChatComponent } from './components/image-chat/image-chat.component';
import { SubscribeComponent } from './components/subscribe/subscribe.component';
import { authGuard } from './shared/guards/auth.guard';
export const appRoutes: Route[] = [
  { path: '', redirectTo: 'auth', pathMatch: 'full' },
  {
    path: 'auth',
    loadChildren: () =>
      import('./components/auth/auth.module').then((m) => m.AuthModule),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./components/dashboard/dashboard.module').then(
        (m) => m.DashboardModule
      ),
  },
  {
    path: 'subscribe',
    component: SubscribeComponent,
  },
  {
    path: 'image-chat',
    component: ImageChatComponent,
  },
];
