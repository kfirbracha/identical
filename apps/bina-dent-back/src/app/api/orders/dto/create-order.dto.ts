import { Order, OrderDetails, OrderStatus } from '@bina-dent-workspace';

export class CreateOrderDto implements Order {
  status: OrderStatus;
  paymentStatus: string;
  orderDetails: OrderDetails;
  userId: string;
  orderTotalPrice: number;
  order: number | string;
  id?: string;
  year: number;
  month: number;
}
