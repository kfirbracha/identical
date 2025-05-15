export interface User {
  email: string;
  id: string;
  name: string;
  role: string;
  balance?: number;
  balanceArray?: {
    date: string;
    amount: number;
  }[];
  userTopUpArray?: {
    date: number;
    amount: number;
  }[];
  paymentDocuments?: {
    date: string;
    payment: any;
  }[];
  isActive?: boolean;
  clientId?: string;
  clientName?: string;
}

export enum UserEnum {
  email = 'email',
  id = 'id',
  name = 'name',
  role = 'role',
  balance = 'balance',
}

export enum UserToHebrew {
  email = 'אימייל',
  id = 'מזהה',
  name = 'שם',
  role = 'גודל',
  balance = 'יתרה',
  password = 'סיסמה',
}
