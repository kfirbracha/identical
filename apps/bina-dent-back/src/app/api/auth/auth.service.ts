import { Injectable, Logger } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { CreateAuthDto } from './dto/create-auth.dto';

@Injectable()
export class AuthService {
  private logger = new Logger('AuthService');
  constructor(private firestoreService: FirestoreService) {}
  async login(credentials: CreateAuthDto) {
    this.logger.log('Login Method Called');
    return await this.firestoreService.login(credentials);
  }
}
