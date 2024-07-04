import { Test, TestingModule } from '@nestjs/testing';
import { FirestoreService } from '../../shared/firestore.service';
import { MailerService } from '../../shared/modules/mailer/mailer.service';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, FirestoreService, MailerService],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
