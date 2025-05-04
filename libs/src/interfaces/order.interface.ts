import { OrderStatus } from './status.interface';

export interface BaseOrder {
  orderTotalPrice: number;
  id?: string;
  paymentStatus: string;
  status: OrderStatus;
  order: number | string;
  year: number;
  month: number;
  userId: string;
}

export interface Order extends BaseOrder {
  orderDetails?: OrderDetails;
  creationDate?: number;
  ticket?: string;
}

export interface OrderUi extends BaseOrder, OrderDetails {
  ticket: string;
}

export interface OrderDetails {
  צבע: string;
  'סוג PIN סריקה': string;
  'מידע וצריך להוסיף חרסינה ורודה דימוי חניכיים האם ניתן להוסיף? ': string;
  עדיפות: string;
  'אורטודנטיה\\קשתיות': string;
  'סוג עבודה': string;
  'מידע ויש בעיית מקום עם הנגדי': string;
  'בהזמנה מוברגת - האם להפוך למודבק על שתלים כשיש חור בבוקל': string;
  'צירוף קבצים': '';
  'האם לכסות שתלים חשופים או נציג של מבנים מעל החניכיים': string;
  'גוף הכרטיסים': string;
  'הזמנת שליח': string;
  'מידע ויש אנדרקט': string;
  שרות: string;
  כתרים: string;
  'האם לבצע מבנה אינדיבידואלי': string;
  'בקשות/הערות להזמנה'?: string;
  'כמות כתרים'?: string;
  תותבות: string;
  'שם הפציינט': string;
  תגובות: {
    author?: string;
    body?: string;
    image?: string;
    imageType: string;
  }[];
  rejectionNote?: string;
  documentUrl?: string;
  creationDate: number;
}
