import { client } from './query';

export function loadAccountProfile(userId: string) {
  const db = client();
  return Promise.all([
    db.from('client_profiles').select('*').eq('id', userId).maybeSingle(),
    db.rpc('claim_matching_business'),
  ]);
}

export function ownerInvitation(shop: string) {
  return client().from('business_owner_invitations').select('email').eq('business_id', shop).maybeSingle();
}

export function setOwnerInvitation(shop: string, email: string | null) {
  return client().rpc('set_business_owner_invitation', { p_business_id: shop, p_email: email });
}

export function ownedBusinesses(userId: string) {
  return client().from('businesses').select('*').eq('owner_user_id', userId).order('name').order('id');
}
