export class CreateOrderDto {
  status: string;
  paymentStatus: string;
  orderDetails: { [key: string]: any };
  userId: string;
  orderTotalPrice: number;
}
