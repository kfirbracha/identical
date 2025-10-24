export interface Notification {
  id?: string;
  title: string;
  orderId: string;
  orderNumber: string;
  status: string;
  isRead?: boolean;
  creationDate?: number;
}
