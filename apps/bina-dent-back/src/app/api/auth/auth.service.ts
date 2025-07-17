import { Injectable, Logger } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { PaypalService } from '../../shared/services/paypal/paypal.service';
import { CreateAuthDto } from './dto/create-auth.dto';

@Injectable()
export class AuthService {
  private logger = new Logger('AuthService');
  constructor(
    private firestoreService: FirestoreService,
    private paypalService: PaypalService
  ) {}
  async login(credentials: CreateAuthDto) {
    this.logger.log('Login Method Called');
    const user = await this.firestoreService.login(credentials);
    if (user && user.role === 'admin') {
      return user;
    }
    console.log('USER IS ::::', user);
    if (user) {
      const subscription = await this.paypalService.getSubscription(user);
      console.log('SUBSCRIPTION IS ::::', subscription);
      if (subscription?.status === 'ACTIVE') {
        return user;
      } else {
        return user;
      }
    }
  }
}
