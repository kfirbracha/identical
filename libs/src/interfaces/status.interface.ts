export enum OrderStatus {
  PENDING = 'pending',
  COMPLETE = 'completed',
  CANCELLED = 'cancelled',
  PROCESSING = 'processing',
  REJECTED = 'rejected',
  IN_PROGRESS = 'inProgress',
}

export enum OrderPaymentStatus {
  PENDING = 'pending',
  COMPLETE = 'complete',
  CANCELLED = 'cancelled',
  PROCESSING = 'processing',
}

export enum OrderPaymentStatusToHebrew {
  pending = 'ממתין לתשלום',
  completed = 'שולם בהצלחה',
  paidPartially = 'שולם חלקית',
  late = 'באיחור ',
}
