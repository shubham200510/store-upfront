export interface ClientProfile {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  shop_name: string | null;
  role: 'client' | 'super_admin';
  created_at: string;
}

export interface BusinessOwnerInvitation {
  business_id: string;
  email: string;
  created_at: string;
}
