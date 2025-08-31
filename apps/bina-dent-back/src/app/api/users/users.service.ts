import { Injectable } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { MailerService } from '../../shared/modules/mailer/mailer.service';
import { PaypalService } from '../../shared/services/paypal/paypal.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserBalanceDto } from './dto/update-user-balance.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    private firestoreService: FirestoreService,
    private mailService: MailerService,
    private paypalService: PaypalService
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
    if (data.subscriptionId) {
      const subscription = await this.paypalService.getSubscription(data);
      console.log('subscription', subscription);
      if (subscription.status === 'ACTIVE') {
        data.isActive = true;
      } else {
        data.isActive = false;
      }
    }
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

  async getUserByEmail(email: string) {
    return await this.firestoreService.getUserByEmail(email);
  }

  async registerFcmToken(userId: string, token: string) {
    return await this.firestoreService.addFcmToken(userId, token);
  }

  async unregisterFcmToken(userId: string, token: string) {
    return await this.firestoreService.removeFcmToken(userId, token);
  }

  async cancelSubscription(data: any) {
    const subscriptionCancel = await this.paypalService.cancelSubscription(
      data
    );
    console.log(subscriptionCancel);
    this.firestoreService.updateUser(data.id, { isActive: false });
  }
}
