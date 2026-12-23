export type ServiceUnit = 'Litre' | 'Jar' | 'Meal' | 'Packet';

export type ServiceCategory =
  | 'milk'
  | 'water'
  | 'tiffin'
  | 'newspaper'
  | 'grocery'
  | 'other';

export interface Service {
  id: string;
  name: string;
  category: ServiceCategory;
  unit: ServiceUnit;
  /** Rate per single unit in INR (₹), strictly > 0 */
  rate: number;
  /** Default daily delivered quantity, strictly > 0 */
  defaultQty: number;
  isActive: boolean;
  createdAt: string;
}

export interface DeliveryLog {
  serviceId: string;
  /** Local date key in YYYY-MM-DD format */
  date: string;
  /** 0 = skipped / holiday, > 0 = delivered quantity */
  qty: number;
  note?: string;
  updatedAt: string;
}

export interface PaymentRecord {
  serviceId: string;
  /** Month key in YYYY-MM format */
  monthKey: string;
  isPaid: boolean;
  paidAt?: string;
}

export interface PersistedAppData {
  services: Service[];
  /** Keyed by `${serviceId}__${YYYY-MM-DD}` */
  logs: Record<string, DeliveryLog>;
  /** Keyed by `${serviceId}__${YYYY-MM}` */
  payments: Record<string, PaymentRecord>;
  seeded: boolean;
}

export type DayStatus = 'default' | 'modified' | 'skipped' | 'unlogged';

export interface ModifiedDayEntry {
  date: string;
  label: string;
  qty: number;
  note?: string;
}

export interface MonthlyBill {
  service: Service;
  monthKey: string;
  monthLabel: string;
  deliveredDays: number;
  skippedDays: number;
  extraDays: number;
  totalQty: number;
  rate: number;
  totalAmount: number;
  skippedDates: string[];
  modifiedEntries: ModifiedDayEntry[];
  isPaid: boolean;
  paidAt?: string;
}

export interface ServiceFormValues {
  name: string;
  category: ServiceCategory;
  unit: ServiceUnit;
  rate: number;
  defaultQty: number;
  isActive?: boolean;
}
