export interface User {
  email: string;
  id: string;
  name: string;
  role: string;
  balance?: number;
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
}
