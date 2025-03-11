import { Order, User } from '@bina-dent-workspace';
import { Injectable, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { getDownloadURL } from 'firebase-admin/storage';
import * as serviceAccount from '../../assets/dental-d4473-firebase-adminsdk-5dbvd-23ae47a689.json';
import { CreateOrderDto } from '../api/orders/dto/create-order.dto';
import multer = require('multer');
// const firebaseConfig = {
//   apiKey: 'AIzaSyDM9J9Beu4S6AycEZflR3shsEj9Kgd0AX8',
//   authDomain: 'dental-d4473.firebaseapp.com',
//   projectId: 'dental-d4473',
//   storageBucket: 'dental-d4473.appspot.com',
//   messagingSenderId: '448219428395',
//   appId: '1:448219428395:web:a312f53c6b4b74b0579c6e',
//   measurementId: 'G-3BN9D9D3D7',
// };
enum paymentStatus {
  COMPLETED = 'completed',
  LATE = 'late',
  PAID_PARTIALLY = 'paidPartially',
  PENDING = 'pending',
}
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
  storageBucket: 'gs://dental-d4473.appspot.com',
});
const db = admin.firestore();
@Injectable()
export class FirestoreService {
  private readonly logger = new Logger(FirestoreService.name);

  async createUser(user: {
    email: string;
    name: string;
    password: string;
    role: string;
    balance: number;
  }) {
    const id = (await (await db.collection('users').add({})).get()).id;
    return await db
      .collection('users')
      .doc(id)
      .set({
        id,
        ...user,
      });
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
    return (await db.collection('users').get()).docs.map((doc) => doc.data());
  }

  async updateUser(id: string, data: any): Promise<void> {
    console.log({ id, data });

    const user = (await db.collection('users').doc(id).get())?.data();
    await db
      .collection('users')
      .doc(id)
      .set(
        {
          ...user,
          ...data,
        },
        { merge: true }
      );
  }

  async deleteUser(id: string): Promise<void> {
    await db.collection('users').doc(id).delete();
  }

  async createOrder(order: Order) {
    try {
      const docId = (await db.collection('orders').add({})).id;
      const docs = (await db.collection('orders').get()).docs.length;

      console.log({ order });
      const author = (
        await db.collection('users').doc(order.userId).get()
      ).data()?.name;
      const createdOrder = await db
        .collection('orders')
        .doc(docId)
        .set({
          ...order,
          orderDetails: {
            ...order.orderDetails,
            תגובות: order.orderDetails?.['בקשות/הערות להזמנה']
              ? [
                  {
                    author,
                    body: order.orderDetails?.['בקשות/הערות להזמנה'],
                  },
                ]
              : [],
          },
          id: docId,
          order: docs.toString().padStart(4, '0'),
          year: new Date().getFullYear(),
          month: new Date().getMonth() + 1,
        });
      console.log({ createdOrder });

      return {
        orderId: docs.toString().padStart(4, '0'),
        success: true,
        createdOrder,
        order: (await db.collection('orders').doc(docId).get()).data(),
      };
    } catch (e) {
      return {
        success: false,
        message: e?.message || e,
      };
    }
  }

  async updateOrder(data: CreateOrderDto) {
    console.log(data);

    const doc = (await db.collection('orders').doc(data.id!).get()).data();
    const docComments = doc?.orderDetails?.['תגובות']?.length
      ? doc?.orderDetails?.['תגובות']
      : [];
    const comments = data.orderDetails?.['תגובות']?.length
      ? docComments.push(data.orderDetails?.['תגובות'])
      : docComments;

    return db
      .collection('orders')
      .doc(data.id!)
      .set(
        {
          ...doc,
          ...data,
          orderDetails: {
            ...doc?.orderDetails,
            ...data.orderDetails,
            תגובות: comments,
          },
        },
        {
          merge: true,
        }
      );
  }

  async getAllOrders(id?: string): Promise<any> {
    console.log({ id });

    const orders = id
      ? (
          await db.collection('orders').where('userId', '==', id).get()
        ).docs.map((doc) => doc.data())
      : (await db.collection('orders').get()).docs.map((doc) => doc.data());

    //TODO: add pagination - by 25
    // (await db.collection('orders').startAfter(orders[orders.length-1].id).limit(25).get()).docs.map((doc) => doc.data());

    console.log(orders);

    return orders.reduce((acc, current) => {
      const { status } = current;

      if (!acc[status]) {
        acc[status] = [current];
      } else acc[status].push(current);
      return acc;
    }, {});
  }
  async getOrder(id: string): Promise<any> {
    return (await db.collection('orders').doc(id).get()).data();
  }

  async getOrdersByStatus(status?: string, id?: string) {
    if (id === 'NhdhtbQGxyIoU2hny4uB') {
      if (!status) {
        return (await db.collection('orders').get()).docs.map((doc) => {
          const d = doc.data();
          return Object.keys(d).reduce((accu, val) => {
            if (!accu) {
              accu = {};
            }
            if (val === 'id') {
              accu = { ...accu, ticket: `#${d['order']}`, id: d[val] };
            } else if (val === 'orderDetails') {
              accu = { ...accu, ...d[val] };
            } else {
              accu = { ...accu, [val]: d[val] };
            }
            return accu;
          }, {});
        });
      } else {
        return (
          await db.collection('orders').where('status', '==', status).get()
        ).docs.map((doc) => {
          const d = doc.data();
          return Object.keys(d).reduce((accu, val) => {
            if (!accu) {
              accu = {};
            }
            if (val === 'id') {
              accu = { ...accu, ticket: `#${d['order']}`, id: d[val] };
            } else if (val === 'orderDetails') {
              accu = { ...accu, ...d[val] };
            } else {
              accu = { ...accu, [val]: d[val] };
            }
            return accu;
          }, {});
        });
      }
    }
    if (!status) {
      return (
        await db.collection('orders').where('userId', '==', id).get()
      ).docs.map((doc) => {
        const d = doc.data();
        return Object.keys(d).reduce((accu, val) => {
          if (!accu) {
            accu = {};
          }
          if (val === 'id') {
            accu = { ...accu, ticket: `#${d['order']}`, id: d[val] };
          } else if (val === 'orderDetails') {
            accu = { ...accu, ...d[val] };
          } else {
            accu = { ...accu, [val]: d[val] };
          }
          return accu;
        }, {});
      });
    }
    return (
      await db
        .collection('orders')
        .where('status', '==', status)
        .where('userId', '==', id)
        .get()
    ).docs.map((doc) => {
      const d = doc.data();
      return Object.keys(d).reduce((accu, val) => {
        if (!accu) {
          accu = {};
        }
        if (val === 'id') {
          accu = { ...accu, ticket: `#${d['order']}`, id: d[val] };
        } else if (val === 'orderDetails') {
          accu = { ...accu, ...d[val] };
        } else {
          accu = { ...accu, [val]: d[val] };
        }
        return accu;
      }, {});
    });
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

  async login(credentials: {
    email: string;
    password: string;
  }): Promise<void | User> {
    try {
      const user = (
        await db
          .collection('users')
          .where('email', '==', credentials.email)
          .where('password', '==', credentials.password)
          .get()
      ).docs[0]?.data();

      this.logger.log({ user });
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
    } catch (err) {
      console.log('ERROR LOGIN', err);
    }
  }

  async getFormFields() {
    const data = (
      await db.collection('form-fields').orderBy('order', 'asc').get()
    ).docs.map((doc) => doc.data());
    console.log(data);
    return data;
  }

  async getQuickViewData(data: {
    pageSize: number;
    pageIndex: number;
    previousPageIndex: number;
    userid?: string;
    id?: string;
    month?: number;
    year?: string;
  }) {
    let query = db.collection('orders').orderBy('order', 'asc');
    if (data.month) {
      query = query.where('month', '==', data.month);
    }
    if (data.year) {
      query = query.where('year', '==', data.year);
    }
    if (data.userid) {
      query = query.where('userId', '==', data.userid);
    }
    const length = data.userid
      ? (await db.collection('orders').where('userId', '==', data.userid).get())
          .docs.length
      : (await db.collection('orders').orderBy('order', 'desc').get()).docs
          .length;
    const docs = await query.get();
    console.log({ docs });

    const response = {
      length,
      docs: docs.docs
        .map((doc) => {
          const d = doc.data();
          console.log({ d });

          return Object.keys(d).reduce((accu: any, val: any) => {
            if (!accu) {
              accu = {};
            }
            if (val === 'id') {
              accu = { ...accu, ticket: `#${d['order']}`, id: d[val] };
            } else if (val === 'orderDetails') {
              accu = { ...accu, ...d[val] };
            } else {
              accu = { ...accu, [val]: d[val] };
            }
            return accu;
          }, {});
        })
        .sort((a, b) => parseInt(b.order, 10) - parseInt(a.order, 10)), // Sort by order number
    };
    console.log({ response });

    return response;
  }

  async uploadFile(file: Express.Multer.File, storagePath = 'documents/') {
    const storage = admin.storage().bucket();
    const time = Date.now();
    const fileName = `${time}-${file.originalname}`;
    const storageFile = storage.file(storagePath + fileName);

    return await storageFile.save(file.buffer).then(async () => {
      const documentUrl = await getDownloadURL(storageFile);
      return { documentUrl };
    });
  }

  async updateUserBalance({
    id,
    data,
  }: {
    id: string;
    data: {
      date: string;
      documentUrl: string;
    };
  }) {
    console.log('BALANCE', id, data);
    const user = (await db.collection('users').doc(id).get()).data();
    const balanceArray = user?.balanceArray ? user?.balanceArray : [];
    balanceArray.push({ ...data, order: balanceArray.length + 1 });
    const response = await db
      .collection('users')
      .doc(id)
      .set({ balanceArray }, { merge: true });
    return user?.name;
  }

  async addMessage(message: {
    image: string;
    body: string;
    author: string;
    imageType: string;
    orderId: string;
    creationDate: number;
  }) {
    const doc = (
      await db.collection('orders').doc(message.orderId).get()
    ).data();
    const response = await db
      .collection('orders')
      .doc(message.orderId)
      .update({
        ...doc,
        orderDetails: {
          ...doc?.orderDetails,
          תגובות: [
            ...doc!.orderDetails['תגובות']!,
            {
              ...message,
            },
          ],
        },
      });
    return response;
  }

  public async topUpUserBalance(userId: string, amount: number) {
    const user = (await db.collection('users').doc(userId).get()).data();
    const userCurrentBalance = user?.balance ? user?.balance : 0;
    const balance = userCurrentBalance + amount;
    const userTopUpArray = user?.topUpArray ? user?.topUpArray : [];
    userTopUpArray.push({
      amount,
      date: Date.now(),
    });
    return await db
      .collection('users')
      .doc(userId)
      .update({
        balance,
        userTopUpArray,
      })
      .then((res) => {
        return {
          success: true,
        };
      })
      .catch((err) => {
        return {
          success: false,
        };
      });
  }

  async reduceUserBalance(
    userId: string,
    amount: number
  ): Promise<{
    success: boolean;
    negativeBalance: boolean | 'none';
    paidStatus?: paymentStatus;
  }> {
    const user = (await db.collection('users').doc(userId).get()).data();
    const userCurrentBalance = user?.balance ? user?.balance : 0;
    return await db
      .collection('users')
      .doc(userId)
      .update({
        balance: userCurrentBalance - amount,
      })
      .then((res) => {
        if (userCurrentBalance - amount > 0) {
          return {
            success: true,
            negativeBalance: false,
            paidStatus: paymentStatus.COMPLETED,
          };
        } else {
          return {
            success: true,
            negativeBalance: true,
            paidStatus:
              userCurrentBalance === 0
                ? paymentStatus.LATE
                : paymentStatus.PAID_PARTIALLY,
          };
        }
      })
      .catch((err) => {
        return {
          success: false,
          negativeBalance: 'none',
        };
      });
  }

  async updateField(data: any) {
    return await db.collection('form-fields').doc(data.id).update(data);
  }
}
