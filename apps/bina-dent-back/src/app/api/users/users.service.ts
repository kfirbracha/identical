import { Injectable } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { MailerService } from '../../shared/modules/mailer/mailer.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserBalanceDto } from './dto/update-user-balance.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    private firestoreService: FirestoreService,
    private mailService: MailerService
  ) {}
  async create(createUserDto: CreateUserDto) {
    return await this.firestoreService.createUser(createUserDto);
  }

  async findAll(id?: string) {
    return await this.firestoreService.getUsers(id);
  }

  async findOne(id: string) {
    return await this.firestoreService.getUsers(id);
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    return await this.firestoreService.updateUser(id, updateUserDto);
  }

  async remove(id: string) {
    return await this.firestoreService.deleteUser(id);
  }

  async updateUserData(data: any) {
    return await this.firestoreService.updateUser(data.id, data);
  }

  async addUserBalance(data: UpdateUserBalanceDto) {
    const response = await this.firestoreService.updateUserBalance(data);
    await this.mailService.sendMail(
      'identicallabo@gmail.com',
      'מסמך תשלום חדש',
      `התקבל מסמך תשלום חדש מאת ${response} 
      להורדה : ${data.data.documentUrl}
      `
    );
    return {
      success: true,
    };
  }

  async topUpUserBalance(data: { amount: number; userId: string }) {
    return await this.firestoreService.topUpUserBalance(
      data.userId,
      data.amount
    );
  }

  async getUser(id: string) {
    return await this.firestoreService.getUsers(id);
  }

  async addBalance(userId: string, amount: number) {
    return await this.firestoreService.addBalance(userId, amount);
  }
}
