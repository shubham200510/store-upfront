import type { Business } from './business';
export interface ShopOps {
  business_id: string;
  plan: string | null;
  renewal: string | null;
  setup: string;
  dispatch: string;
}
export interface ConsolePlan {
  name: string;
  monthly: number;
  annual: number;
  standees: number;
}
export interface Collection {
  id: string;
  business_id: string;
  amount: number;
  reference: string;
  recorded_at: string;
}
export interface DayStats {
  orderValue: number;
  openOrders: number;
  received: number;
  scans: number;
  contacts: number;
}
export interface PlatformPreferences {
  id: boolean;
  yearly_default: boolean;
  show_demos: boolean;
  support_email: string | null;
}

export type DirectoryPage = {
  total: number;
  page: number;
  live: number;
  pending: number;
  dispatch: number;
  shops: Business[];
  rows: string[];
  queue: string[];
  ops: ShopOps[];
  planCounts: Record<string, number>;
};
