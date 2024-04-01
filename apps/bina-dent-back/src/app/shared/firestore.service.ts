import { User } from '@bina-dent-workspace';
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
      const user = (await db.collection('users').doc(id).get())?.data();
      if (user)
        return Object.keys(user)?.reduce((accu, val) => {
          if (!accu) {
            return {};
          }
          if (val === 'password') {
            return accu;
          }
          return { ...accu, [val]: user[val] };
        }, {});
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

  async getAllOrders(id?: string): Promise<any> {
    const orders = id
      ? (
          await db.collection('orders').where('userid', '==', id).get()
        ).docs.map((doc) => doc.data())
      : (await db.collection('orders').get()).docs.map((doc) => doc.data());

    //TODO: add pagination - by 25
    // (await db.collection('orders').startAfter(orders[orders.length-1].id).limit(25).get()).docs.map((doc) => doc.data());

    return orders.reduce((acc, current) => {
      const { status } = current;

      if (!acc[status]) {
        acc[status] = [current];
      } else acc[status].push([current]);
      return acc;
    }, {});
  }
  async getOrder(id: string): Promise<any> {
    return (await db.collection('orders').doc(id).get()).data();
  }

  async getOrdersByStatus(status: string) {
    return (
      await db.collection('orders').where('status', '==', status).get()
    ).docs.map((doc) => doc.data());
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

  async login(credentials: { email: string; password: string }): Promise<User> {
    const user = (
      await db
        .collection('users')
        .where('email', '==', credentials.email)
        .where('password', '==', credentials.password)
        .get()
    ).docs[0]?.data();

    return Object.keys(user).reduce((accu, val) => {
      if (!accu) {
        return (accu = {});
      }
      if (val === 'password') {
        return accu;
      }
      return {
        ...accu,
        [val]: user[val],
      };
    }, {}) as User;
  }

  async getFormFields() {
    return (
      await db.collection('form-fields').orderBy('order', 'asc').get()
    ).docs.map((doc) => doc.data());
  }
}
