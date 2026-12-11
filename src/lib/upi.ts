export function upiLink(vpa: string, name: string, mcc: string, ref: string, amount: number) {
  if (
    !/^[a-z\d._-]{2,128}@[a-z\d]{2,64}$/i.test(vpa) ||
    !/^\d{4}$/.test(mcc) ||
    !name.trim() ||
    !ref ||
    !Number.isFinite(amount) ||
    amount <= 0
  )
    throw new Error('Invalid UPI payment details.');
  const fields = new URLSearchParams({
    pa: vpa,
    pn: name,
    mc: mcc,
    tr: ref.replaceAll('-', ''),
    tn: 'StoreUpfront order',
    am: amount.toFixed(2),
    cu: 'INR',
  });
  return 'upi://pay?' + fields.toString().replaceAll('+', '%20');
}
