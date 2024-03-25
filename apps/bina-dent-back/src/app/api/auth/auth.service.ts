import { Injectable } from '@nestjs/common';
import { FirestoreService } from '../../shared/firestore.service';
import { CreateAuthDto } from './dto/create-auth.dto';

@Injectable()
export class AuthService {
  constructor(private firestoreService: FirestoreService) {}
  async login(credentials: CreateAuthDto) {
    return await this.firestoreService.login(credentials);
  }
}
