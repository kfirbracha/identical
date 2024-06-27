import { Test, TestingModule } from '@nestjs/testing';
import { FirestoreService } from '../../shared/firestore.service';
import { MailerService } from '../../shared/modules/mailer/mailer.service';
import { PdfService } from '../../shared/services/pdf/pdf.service';
import { UsersService } from '../users/users.service';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

describe('OrdersController', () => {
  let controller: OrdersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        OrdersService,
        FirestoreService,
        MailerService,
        PdfService,
        UsersService,
      ],
    }).compile();

    controller = module.get<OrdersController>(OrdersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
