import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { Request } from 'express';
import { AddMessage } from './dto/add-message.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { FileInterceptor } from './file.interceptor';
import { OrdersService } from './orders.service';
import multer = require('multer');
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  async create(@Body() createOrderDto: any, @Req() req: Request) {
    const cookie = req.cookies.__session;
    return await this.ordersService.create(createOrderDto, cookie);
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
  async findByStatus(@Body() getOrders: { status?: string; id: string }) {
    return await this.ordersService.findByStatus(
      getOrders.status,
      getOrders.id
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.ordersService.findOne(id);
  }

  @Post('order/:id')
  async findOrder(@Param('id') id: string) {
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

  @Post('upload-file')
  @UseInterceptors(
    new FileInterceptor('file', 1, {
      limits: {
        fileSize: 1024 * 1024 * 50, // 5MB
      },
    })
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      console.error('No file received');
      throw new Error('No file received');
    }

    try {
      console.log('File received:', file);

      const imageUrl = await this.ordersService.uploadFile(file);
      console.log('Image URL:', imageUrl);

      return imageUrl;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error; // Re-throw the error to ensure it's handled appropriately
    }
  }

  @Post('upload-new-payment')
  @UseInterceptors(new FileInterceptor('file'))
  async uploadNewPayment(
    @UploadedFile() file: Express.Multer.File,
    @Body() data: any
  ) {
    console.log('controller', { file, data });

    const imageUrl = await this.ordersService.uploadNewPayment(
      file,
      data.userId
    );

    return imageUrl;
  }
  @Post('send-email')
  async sendEmail(@Body() data: any) {
    console.log(data);
    return await this.ordersService.sendEmail(data);
  }

  @Post('add-message')
  async addMessage(@Body() data: AddMessage) {
    return await this.ordersService.addMessage(data);
  }

  @Post('update-field')
  async updateField(@Body() data: any) {
    return await this.ordersService.updateField(data);
  }

  @Post('send-whatsapp-message')
  async sendWhatsappMessage(@Body() data: any) {
    return await this.ordersService.sendWhatsappMessage(data);
  }

  @Post('update-order-status-whatsapp')
  async updateOrderStatusWhatsapp() {
    return await this.ordersService.updateOrderStatusWhatsapp();
  }

  @Post('get-expenses')
  async getExpenses(@Body() data: { user: string }) {
    return await this.ordersService.getExpenses(data.user);
  }

  @Post('get-all-expenses-history')
  async getAllExpensesHistory(@Body() data: { user: string }) {
    return await this.ordersService.getAllExpensesHistory(data.user);
  }

  @Post('get-notifications')
  async getNotifications(@Body() data: { userId: string }) {
    return await this.ordersService.getNotifications(data.userId);
  }
  @Post('set-notifications-as-read')
  async setNotificationsAsRead(@Body() data: { userId: string }) {
    return await this.ordersService.setNotificationsAsRead(data.userId);
  }

  @Post('clear-order-notifications')
  async clearOrderNotifications(@Body() data: { orderId: string }) {
    return await this.ordersService.clearOrderNotifications(data.orderId);
  }
}
