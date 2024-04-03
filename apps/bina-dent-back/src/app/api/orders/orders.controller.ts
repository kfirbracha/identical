import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  async create(@Body() createOrderDto: any) {
    return await this.ordersService.create(createOrderDto);
  }

  @Post('fetch')
  async findAll(
    @Body()
    getOrders: {
      id: string;
      pagination?: { lastPage: number; limit: number };
    }
  ) {
    return await this.ordersService.findAll(getOrders.id);
  }

  @Post('get-orders-by-status')
  async findByStatus(@Body() getOrders: { status: string }) {
    return await this.ordersService.findByStatus(getOrders.status);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.ordersService.findOne(id);
  }

  @Post('form-fields')
  async getFormFields() {
    return await this.ordersService.getFormFields();
  }

  @Post('quick-view-data')
  async quickViewData(
    @Body()
    data: {
      pageSize: number;
      pageIndex: number;
      previousPageIndex: number;
      userid?: string;
      id?: string;
      month?: number;
      year?: string;
    }
  ) {
    return await this.ordersService.getQuickViewData(data);
  }

  @Post('update-order')
  async updateOrderStatus(@Body() data: CreateOrderDto) {
    return await this.ordersService.updateOrder(data);
  }
}
