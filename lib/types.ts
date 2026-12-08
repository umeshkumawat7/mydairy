export type ShiftType = 'Morning' | 'Evening';
export type MilkType = 'Cow' | 'Buffalo';
export type FarmerMilkPreference = 'Cow' | 'Buffalo' | 'Both';
export type PaymentMode = 'Cash' | 'UPI' | 'Bank Transfer';
export type AppLanguage = 'en' | 'hi';

export type ScreenId =
  | 'home'
  | 'collect'
  | 'shift-entries'
  | 'farmers'
  | 'farmer-profile'
  | 'add-farmer'
  | 'khata-entry'
  | 'billing'
  | 'bill-detail'
  | 'rate-charts'
  | 'upload-rate-chart'
  | 'more'
  | 'login';

export interface DairyCenterProfile {
  centerName: string;
  village: string;
  centerCode: string;
  operatorName: string;
  phone: string;
  autoPrint: boolean;
  language: AppLanguage;
}

export interface Farmer {
  id: string;
  code: string;
  name: string;
  phone: string;
  village: string;
  milkType: FarmerMilkPreference;
  active: boolean;
  upiId?: string;
  accountNumber?: string;
  ifscCode?: string;
  /** Baseline cycle amounts for rich initial state when combined with live entries */
  openingPayable: number;
  openingUdhaar: number;
}

export interface MilkEntry {
  id: string;
  farmerId: string;
  farmerCode: string;
  farmerName: string;
  date: string; // e.g., "08 Dec 2026"
  shortDate: string; // e.g., "08 Dec"
  shift: ShiftType;
  milkType: MilkType;
  quantity: number;
  fat: number;
  snf: number;
  clr?: number;
  rate: number;
  amount: number;
  time: string;
  synced: boolean;
}

export interface KhataEntry {
  id: string;
  farmerId: string;
  farmerCode: string;
  farmerName: string;
  date: string;
  entryType: 'advance' | 'feed';
  itemName: string;
  quantity: number;
  ratePerUnit: number;
  amount: number;
  notes?: string;
  notifyFarmer: boolean;
}

export interface FarmerBill {
  id: string;
  farmerId: string;
  farmerCode: string;
  farmerName: string;
  village: string;
  cycleId: string;
  cycleLabel: string;
  totalLitres: number;
  milkAmount: number;
  deductions: number;
  carryForward: number;
  netPayable: number;
  paidAmount: number;
  paymentMode: PaymentMode;
  status: 'pending' | 'paid';
}

export interface RateChart {
  id: string;
  milkType: MilkType;
  title: string;
  format: 'FAT + SNF Matrix' | 'FAT Only' | 'CLR Based';
  effectiveFrom: string;
  dateRangeLabel: string;
  fileName: string;
  status: 'active' | 'archived';
  fatMin: number;
  fatMax: number;
  snfMin: number;
  snfMax: number;
  rateMin: number;
  rateMax: number;
  baseRate: number;
  fatFactor: number;
  snfFactor: number;
}

export interface AuditLogItem {
  id: string;
  title: string;
  meta: string;
  badge: 'Synced' | 'Logged';
}

export interface PrintSlipPayload {
  title: string;
  subtitle: string;
  farmerLabel: string;
  rows: { label: string; value: string }[];
  totalLabel: string;
  totalValue: string;
  footerNote?: string;
}
