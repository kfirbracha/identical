import { Notification, Order, User } from '@bina-dent-workspace';
import { Injectable, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { getDownloadURL } from 'firebase-admin/storage';
import moment from 'moment';
// import * as serviceAccount from '../../assets/dental-d4473-firebase-adminsdk-5dbvd-23ae47a689.json';
import { ChatSession } from '../api/ai-agent/ai-agent.service';
import { CreateOrderDto } from '../api/orders/dto/create-order.dto';
// eslint-disable-next-line @typescript-eslint/no-var-requires
// const serviceAccount = require('../../assets/dental-d4473-firebase-adminsdk-5dbvd-23ae47a689.json');
import multer = require('multer');
enum paymentStatusEnum {
  COMPLETED = 'completed',
  LATE = 'late',
  PAID_PARTIALLY = 'paidPartially',
  PENDING = 'pending',
}
// console.log('Loading Service Account:', {
//   project_id: serviceAccount.project_id,
//   private_key_len: serviceAccount.private_key?.length,
//   client_email: serviceAccount.client_email,
// });
admin.initializeApp({
  // credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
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
    phoneNumber: string;
    isActive?: boolean;
  }) {
    const number = (
      await (
        await db.collection('users').orderBy('clientId', 'desc').get()
      ).docs[0].data()
    ).clientId;
    const id = (await (await db.collection('users').add({})).get()).id;
    const clientId = Number(
      Math.random().toFixed(9).toString().replace('.', '')
    );
    return await db
      .collection('users')
      .doc(id)
      .set({
        id,
        // createdAt: serverTimestamp(),
        clientId,
        isActive: typeof user.isActive === 'boolean' ? user.isActive : true,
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

  async updateUser(id: string, data: any): Promise<any> {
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
    return (await db.collection('users').doc(id).get())?.data();
  }

  async addFcmToken(userId: string, token: string) {
    const doc = await db.collection('users').doc(userId).get();
    const user = doc.data() || {};
    const tokens: string[] = Array.isArray(user.fcmTokens)
      ? user.fcmTokens
      : [];
    if (!tokens.includes(token)) {
      tokens.push(token);
    }
    await db
      .collection('users')
      .doc(userId)
      .set({ fcmTokens: tokens }, { merge: true });
    return { success: true };
  }

  async removeFcmToken(userId: string, token: string) {
    const doc = await db.collection('users').doc(userId).get();
    const user = doc.data() || {};
    const tokens: string[] = Array.isArray(user.fcmTokens)
      ? user.fcmTokens.filter((t) => t !== token)
      : [];
    await db
      .collection('users')
      .doc(userId)
      .set({ fcmTokens: tokens }, { merge: true });
    return { success: true };
  }

  async sendPushToUser(
    userId: string,
    payload: {
      title: string;
      body: string;
      icon?: string;
      data?: Record<string, string>;
    }
  ): Promise<{
    success: boolean;
    reason?: string;
    response?: unknown;
    error?: string;
  }> {
    const user = (await db.collection('users').doc(userId).get()).data();
    const tokens: string[] = (user?.fcmTokens || []) as string[];
    console.log({ tokens });
    if (!tokens.length) {
      return { success: false, reason: 'no-tokens' };
    }
    try {
      const response = await admin.messaging().sendEachForMulticast({
        tokens,
        notification: { title: payload.title, body: payload.body },
        data: payload.data,
      });
      return { success: true, response };
    } catch (e) {
      return { success: false, error: (e as Error).message };
    }
  }

  async deleteUser(id: string): Promise<void> {
    await db.collection('users').doc(id).delete();
  }

  async createOrder(order: Order) {
    try {
      const docId = (await db.collection('orders').add({})).id;
      const docs = (await db.collection('orders').get()).docs.length;
      console.log({ userId: order.userId });

      const user = await db
        .collection('users')
        .where('id', '==', order.userId)
        .get();

      const paymentStatus =
        user.docs[0].data().balance - order.orderTotalPrice > 0
          ? paymentStatusEnum.COMPLETED
          : paymentStatusEnum.PENDING;

      console.log({ order });
      const author = (
        await db.collection('users').doc(order.userId).get()
      ).data()?.name;
      console.log({
        orderId:
          user.docs[0].data().clientId.toString() +
          '-' +
          docs.toString().padStart(4, '0'),
      });

      const createdOrder = await db
        .collection('orders')
        .doc(docId)
        .set({
          ...order,
          paymentStatus,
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
          order:
            user.docs[0].data().clientId.toString() +
            '-' +
            docs.toString().padStart(4, '0'),
          year: new Date().getFullYear(),
          month: new Date().getMonth() + 1,
          creationDate: new Date().getTime(),
          adminOrderId: docs.toString().padStart(4, '0'),
        });
      console.log({ createdOrder });

      const updatedUser = await db
        .collection('users')
        .doc(order.userId)
        .update({
          ...user.docs[0].data(),
          balance: user.docs[0].data().balance - order.orderTotalPrice,
        });
      console.log({ updatedUser });
      return {
        orderId:
          user.docs[0].data().clientId.toString() +
          '-' +
          docs.toString().padStart(4, '0'),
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
    console.log({ status, id });

    if (id === 'NhdhtbQGxyIoU2hny4uB') {
      if (!status) {
        // First get all orders
        const orders = await db.collection('orders').get();
        return orders.docs
          .map((doc) => {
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
            }, {} as { creationDate?: number; order?: string; [key: string]: any });
          })
          .sort((a, b) => {
            // If both have creationDate, sort by it
            if (a.creationDate && b.creationDate) {
              return a.creationDate - b.creationDate;
            }
            // If only one has creationDate, prioritize it
            if (a.creationDate) return -1;
            if (b.creationDate) return 1;
            // If neither has creationDate, sort by order number
            return parseInt(a.order || '0') - parseInt(b.order || '0');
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
      if (user['isActive']) {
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
      } else {
        //TODO: handler isNot active user - return to frontend the error and redirect him to subscription page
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
        // throw Error('Not Authorized');
      }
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
    console.log({ file });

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
        lastChargeTotal: balance,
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
    paidStatus?: paymentStatusEnum;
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
            paidStatus: paymentStatusEnum.COMPLETED,
          };
        } else {
          return {
            success: true,
            negativeBalance: true,
            paidStatus:
              userCurrentBalance === 0
                ? paymentStatusEnum.LATE
                : paymentStatusEnum.PAID_PARTIALLY,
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

  async addBalance(userId: string, amount: number) {
    const user = await db.collection('users').where('id', '==', userId).get();
    const userData = user.docs[0].data();
    const balanceArray = userData.balanceArray ? userData.balanceArray : [];
    balanceArray.push({ amount, date: Date.now() });
    const newBalance = (userData.balance || 0) + amount;
    return await db
      .collection('users')
      .doc(userId)
      .update({ 
        balanceArray, 
        balance: newBalance,
        lastChargeTotal: newBalance 
      });
  }

  async getFilteredOrders() {
    const orders = await db
      .collection('orders')
      .where('status', '!=', 'completed')
      .get();
    return orders.docs.map((doc) => doc.data());
  }

  async getUserByEmail(email: string) {
    console.log('email', email);
    const user = await db.collection('users').where('email', '==', email).get();
    return user.docs[0]?.data();
  }

  async getExpenses(user: string) {
    const expenses =
      user === 'NhdhtbQGxyIoU2hny4uB'
        ? await db.collection('orders').get()
        : await db.collection('orders').where('userId', '==', user).get();
    const allOrders = expenses.docs.map((doc) => doc.data());

    // Get last 4 months (including current)
    const now = moment();
    const lastFour = [];
    for (let i = 3; i >= 0; i--) {
      const m = moment(now).subtract(i, 'months');
      lastFour.push({
        month: m.month() + 1,
        year: m.year(),
        label: m.format('MMMM'),
      });
    }

    // For each month, sum orderTotalPrice
    const result = lastFour.map((m) => {
      const ordersForMonth = allOrders.filter((order) => {
        return Number(order.month) === m.month && Number(order.year) === m.year;
      });
      const total = ordersForMonth.reduce(
        (sum, order) => sum + (Number(order.orderTotalPrice) || 0),
        0
      );
      return { month: m.label, total };
    });
    return result;
  }

  async getAllExpensesHistory(user: string) {
    const userData = await db.collection('users').doc(user).get();
    const userBalanceArray = userData.data()?.balanceArray || [];
    return userBalanceArray.map((item: any) => ({
      month: moment(item.date).month() + 1,
      year: moment(item.date).year(),
      amount: item.amount,
    }));
  }

  // Image Chat Methods
  async createImageChat(createImageChatDto: {
    images: string[];
    userEmail: string;
    userName: string;
    userId: string;
    creationDate: number;
  }) {
    const chatRef = db.collection('imageChats').doc();
    const chatId = chatRef.id;

    await chatRef.set({
      id: chatId,
      ...createImageChatDto,
      messages: [
        {
          images: createImageChatDto.images,
          senderId: createImageChatDto.userId,
          senderName: createImageChatDto.userName,
          senderRole: 'user',
          creationDate: createImageChatDto.creationDate,
        },
      ],
      lastMessageDate: createImageChatDto.creationDate,
    });

    return chatId;
  }

  async addImageMessage(addImageMessageDto: {
    chatId: string;
    images: string[];
    senderId: string;
    senderName: string;
    senderRole: 'user' | 'admin';
    creationDate: number;
  }) {
    const chatRef = db.collection('imageChats').doc(addImageMessageDto.chatId);
    const chatDoc = await chatRef.get();

    if (!chatDoc.exists) {
      throw new Error('Image chat not found');
    }

    const chatData = chatDoc.data();
    const messages = chatData?.messages || [];

    messages.push({
      images: addImageMessageDto.images,
      senderId: addImageMessageDto.senderId,
      senderName: addImageMessageDto.senderName,
      senderRole: addImageMessageDto.senderRole,
      creationDate: addImageMessageDto.creationDate,
      isRead: false,
    });

    await chatRef.update({
      messages,
      lastMessageDate: addImageMessageDto.creationDate,
    });

    return { success: true };
  }

  async getImageChats(userId?: string) {
    let query: any = db.collection('imageChats');

    if (userId) {
      query = query.where('userId', '==', userId);
    }

    const snapshot = await query.get();
    const chats = snapshot.docs.map((doc: any) => doc.data());

    // Sort by lastMessageDate in memory instead of in the query
    return chats.sort(
      (a: any, b: any) => (b.lastMessageDate || 0) - (a.lastMessageDate || 0)
    );
  }

  async getImageChat(chatId: string) {
    const doc = await db.collection('imageChats').doc(chatId).get();
    if (!doc.exists) {
      throw new Error('Image chat not found');
    }
    return doc.data();
  }

  // Chat session management methods
  async createChatSession(session: ChatSession): Promise<string> {
    const docRef = await db.collection('chatSessions').add({
      userId: session.userId,
      messages: session.messages,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    });
    return docRef.id;
  }

  async getChatSession(sessionId: string): Promise<ChatSession | null> {
    const doc = await db.collection('chatSessions').doc(sessionId).get();
    if (!doc.exists) {
      return null;
    }
    const data = doc.data();
    return {
      id: doc.id,
      userId: data?.userId,
      messages: data?.messages || [],
      createdAt: data?.createdAt,
      updatedAt: data?.updatedAt,
    } as ChatSession;
  }

  async getUserChatSession(userId: string): Promise<ChatSession | null> {
    const snapshot = await db
      .collection('chatSessions')
      .where('userId', '==', userId)
      .orderBy('updatedAt', 'desc')
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    const data = doc.data();
    return {
      id: doc.id,
      userId: data?.userId,
      messages: data?.messages || [],
      createdAt: data?.createdAt,
      updatedAt: data?.updatedAt,
    } as ChatSession;
  }

  async updateChatSession(
    sessionId: string,
    session: ChatSession
  ): Promise<void> {
    await db.collection('chatSessions').doc(sessionId).update({
      messages: session.messages,
      updatedAt: session.updatedAt,
    });
  }

  async deleteChatSession(sessionId: string): Promise<void> {
    await db.collection('chatSessions').doc(sessionId).delete();
  }

  async getUserChatSessions(userId: string): Promise<ChatSession[]> {
    const snapshot = await db
      .collection('chatSessions')
      .where('userId', '==', userId)
      .orderBy('updatedAt', 'desc')
      .get();

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data?.userId,
        messages: data?.messages || [],
        createdAt: data?.createdAt,
        updatedAt: data?.updatedAt,
      } as ChatSession;
    });
  }
  async addNotificationToChat(data: {
    userId: string;
    notification: Notification;
  }) {
    const newNotification = {
      ...data.notification,
      userId: data.userId,
      creationDate: Date.now(),
      isRead: false,
    };

    // Save to notifications collection (for history)
    const notificationDoc = await db
      .collection('notifications')
      .add(newNotification);

    // Get existing notifications from notifications collection for this user
    const notificationsSnapshot = await db
      .collection('notifications')
      .where('userId', '==', data.userId)
      .get();

    const allNotifications = notificationsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as (Notification & { id: string; userId: string })[];

    // Count unread notifications for the counter
    const unreadCount = allNotifications.filter(
      (n: Notification) => !n.isRead
    ).length;

    // Update the counter in users collection
    await db.collection('users').doc(data.userId).update({
      notifications: unreadCount,
    });

    return { success: true, notificationId: notificationDoc.id };
  }

  async getNotifications(userId: string, isRead?: boolean) {
    // Get notifications from notifications collection
    const query = db.collection('notifications').where('userId', '==', userId);

    const notificationsSnapshot = await query.get();
    let notifications = notificationsSnapshot.docs.map((doc) => {
      const data = doc.data();
      // Remove userId from the notification object before returning
      const { userId: _userId, ...notification } = data;
      return {
        id: doc.id,
        ...notification,
      } as Notification & { id: string };
    });

    // Sort by creationDate descending (newest first)
    notifications = notifications.sort(
      (a, b) => (b.creationDate || 0) - (a.creationDate || 0)
    );

    if (typeof isRead === 'boolean') {
      return notifications.filter(
        (notification: Notification) => notification.isRead === isRead
      );
    }

    return notifications || [];
  }

  async setNotificationsAsRead(userId: string) {
    // Get all unread notifications for this user
    const notificationsSnapshot = await db
      .collection('notifications')
      .where('userId', '==', userId)
      .where('isRead', '==', false)
      .get();

    // Update all unread notifications to read
    const batch = db.batch();
    notificationsSnapshot.docs.forEach((doc) => {
      batch.update(doc.ref, { isRead: true });
    });
    await batch.commit();

    // Update the counter to 0 since all notifications are now read
    await db.collection('users').doc(userId).update({
      notifications: 0,
    });

    return { success: true };
  }

  async getSystemInstructions(): Promise<string | null> {
    const doc = await db.collection('systemInstructions').doc('general').get();
    return doc.exists ? doc.data()?.content || null : null;
  }

  async clearOrderNotifications(orderId: string) {
    const order = await db.collection('orders').doc(orderId).get();
    await db
      .collection('orders')
      .doc(orderId)
      .update({
        ...order.data(),
        orderDetails: {
          ...order.data()?.orderDetails,
          תגובות: order.data()?.orderDetails?.תגובות?.map((comment: any) => ({
            ...comment,
            isRead: true,
          })),
        },
      });
    return { success: true };
  }

  async incrementUserNotifications(userId: string) {
    const userRef = db.collection('users').doc(userId);
    await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists) return;
      const currentNotifications = userDoc.data()?.notifications || 0;
      transaction.update(userRef, { notifications: currentNotifications + 1 });
    });
  }

  async decrementUserNotifications(userId: string, amount: number) {
    const userRef = db.collection('users').doc(userId);
    await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists) return;
      const currentNotifications = userDoc.data()?.notifications || 0;
      const newNotifications = Math.max(0, currentNotifications - amount);
      transaction.update(userRef, { notifications: newNotifications });
    });
  }

  async markImageChatMessagesAsRead(chatId: string, userId: string) {
    const chatRef = db.collection('imageChats').doc(chatId);
    const chatDoc = await chatRef.get();
    if (!chatDoc.exists) throw new Error('Chat not found');

    const data = chatDoc.data();
    let unreadCount = 0;
    const messages = (data?.messages || []).map((msg: any) => {
      // Mark messages NOT sent by the user as read (i.e. incoming messages)
      if (msg.senderId !== userId && !msg.isRead) {
        unreadCount++;
        return { ...msg, isRead: true };
      }
      return msg;
    });

    if (unreadCount > 0) {
      await chatRef.update({ messages });

      // Mark related Notifications as Read
      const notificationsQuery = await db
        .collection('notifications')
        .where('chatId', '==', chatId)
        .where('userId', '==', userId)
        .where('isRead', '==', false)
        .get();

      const batch = db.batch();
      notificationsQuery.docs.forEach((doc) => {
        batch.update(doc.ref, { isRead: true });
      });
      await batch.commit();

      // Recalculate User Notifications Count
      const allNotificationsQuery = await db
        .collection('notifications')
        .where('userId', '==', userId)
        .where('isRead', '==', false)
        .get();

      const totalUnread = allNotificationsQuery.size;

      await db.collection('users').doc(userId).update({
        notifications: totalUnread,
      });
    }
    return { success: true, unreadCount };
  }
}
