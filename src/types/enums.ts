export enum RoleCode {
  ADMIN = 'ADMIN',
  TKMH = 'TKMH',
  CAM = 'CAM',
  UROP = 'UROP',
}

export enum ToolStatus {
  AVAILABLE = 'available',
  RESERVED = 'reserved',
  ISSUED = 'issued',
  IN_SHARPENING = 'in_sharpening',
  SCRAPPED = 'scrapped',
}

export enum MovementType {
  ISSUE = 'issue',
  RECEIVE = 'receive',
  TRANSFER = 'transfer',
  RESERVE = 'reserve',
  RESERVE_CANCEL = 'reserve_cancel',
  RETURN = 'return',
  SHARPENING_SEND = 'sharpening_send',
  SHARPENING_RECEIVE = 'sharpening_receive',
  SCRAP = 'scrap',
}

export enum ReservationStatus {
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
  EXPIRED = 'expired',
}

export enum SharpeningStatus {
  SENT = 'sent',
  IN_PROCESS = 'in_process',
  RETURNED = 'returned',
}

export enum NotificationType {
  STOCK_LOW = 'stock_low',
  STOCK_CRITICAL = 'stock_critical',
  RESERVATION_CONFLICT = 'reservation_conflict',
}
