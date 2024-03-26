import { Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';
import * as serviceAccount from '../../assets/dental-d4473-firebase-adminsdk-5dbvd-1e533b5034.json';
// const firebaseConfig = {
//   apiKey: 'AIzaSyDM9J9Beu4S6AycEZflR3shsEj9Kgd0AX8',
//   authDomain: 'dental-d4473.firebaseapp.com',
//   projectId: 'dental-d4473',
//   storageBucket: 'dental-d4473.appspot.com',
//   messagingSenderId: '448219428395',
//   appId: '1:448219428395:web:a312f53c6b4b74b0579c6e',
//   measurementId: 'G-3BN9D9D3D7',
// };
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
});
const db = admin.firestore();
@Injectable()
export class FirestoreService {
  async createUser(user: any): Promise<void> {
    (await (await db.collection('users').add(user)).get()).data();
  }

  async getUsers(id?: string): Promise<any> {
    if (id) {
      return (await db.collection('users').doc(id).get()).data();
    }
    return (await db.collection('users').get()).docs;
  }

  async updateUser(id: string, data: any): Promise<void> {
    await db.collection('users').doc(id).update(data);
  }

  async deleteUser(id: string): Promise<void> {
    await db.collection('users').doc(id).delete();
  }

  async createOrder(order: any) {
    return (await (await db.collection('orders').add(order)).get()).data();
  }

  async updateOrder(id: string, order: any) {
    return db.collection('orders').doc(id).update(order);
  }

  async getAllOrders(): Promise<any> {
    return (await db.collection('orders').get()).docs;
  }
  async getOrder(id: string): Promise<any> {
    return (await db.collection('orders').doc(id).get()).data();
  }

  async updateOrderStatus(id: string, status: string) {
    return await db.collection('orders').doc(id).update({ status: status });
  }

  async updateOrderPaymentStatus(id: string, status: string) {
    return await db
      .collection('orders')
      .doc(id)
      .update({ paymentStatus: status });
  }

  async login(credentials: { email: string; password: string }) {
    return (
      await db
        .collection('users')
        .where('email', '==', credentials.email)
        .where('password', '==', credentials.password)
        .get()
    ).docs[0]?.data();
  }
}
