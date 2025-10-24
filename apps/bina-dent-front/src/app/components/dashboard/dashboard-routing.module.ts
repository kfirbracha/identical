import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { adminGuard } from '../../shared/guards/admin/admin.guard';
import { AiAgentChatComponent } from './components/ai-agent-chat/ai-agent-chat.component';
import { ClientsComponent } from './components/clients/clients.component';
import { CreateOrderComponent } from './components/create-order/create-order.component';
import { CreateUserComponent } from './components/create-user/create-user.component';
import { ExpensesHistoryComponent } from './components/expenses-history/expenses-history.component';
import { HomeComponent } from './components/home/home.component';
import { ImageChatAdminComponent } from './components/image-chat-admin/image-chat-admin.component';
import { ImageChatClientComponent } from './components/image-chat-client/image-chat-client.component';
import { InventoryComponent } from './components/inventory/inventory.component';
import { NotificationsComponent } from './components/notifications/notifications.component';
import { OrdersStatusComponent } from './components/orders-status/orders-status.component';
import { OrdersComponent } from './components/orders/orders.component';
import { PersonalAreaComponent } from './components/personal-area/personal-area.component';
import { TicketComponent } from './components/ticket/ticket.component';
import { UserComponent } from './components/user/user.component';
import { DashboardComponent } from './dashboard.component';
import { StatusComponent } from './status/status.component';

const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    children: [
      { path: '', component: HomeComponent },
      {
        path: 'orders',
        component: OrdersComponent,
      },
      {
        path: 'inventory',
        component: InventoryComponent,
      },
      {
        path: 'create-order',
        component: CreateOrderComponent,
      },
      {
        path: 'create-user',
        component: CreateUserComponent,
      },
      {
        path: 'personal-area',
        component: PersonalAreaComponent,
      },
      {
        path: 'orders-status',
        component: OrdersStatusComponent,
      },
      {
        path: 'expenses-history',
        component: ExpensesHistoryComponent,
      },
      {
        path: 'ticket/:id',
        component: TicketComponent,
      },
      {
        path: 'clients',
        canActivate: [adminGuard],
        component: ClientsComponent,
      },
      {
        path: 'users/:id',
        canActivate: [adminGuard],
        component: UserComponent,
      },
      {
        path: 'orders/status/:status',
        component: StatusComponent,
      },
      {
        path: 'image-chat-admin',
        canActivate: [adminGuard],
        component: ImageChatAdminComponent,
      },
      {
        path: 'image-chat-client',
        component: ImageChatClientComponent,
      },
      {
        path: 'ai-agent',
        component: AiAgentChatComponent,
      },
      {
        path: 'notifications',
        component: NotificationsComponent,
      },
      { path: '**', redirectTo: '' },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DashboardRoutingModule {}
