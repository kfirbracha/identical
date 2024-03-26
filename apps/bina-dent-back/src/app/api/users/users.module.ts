import { Module } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  controllers: [UsersController],
  providers: [UsersService, FirestoreService],
})
export class UsersModule {}
