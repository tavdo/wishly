export function formatGEL(amount: number): string {
  return `${amount.toLocaleString('ka-GE')}₾`;
}

const KA_MONTHS = [
  'იანვარი',
  'თებერვალი',
  'მარტი',
  'აპრილი',
  'მაისი',
  'ივნისი',
  'ივლისი',
  'აგვისტო',
  'სექტემბერი',
  'ოქტომბერი',
  'ნოემბერი',
  'დეკემბერი',
];

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${KA_MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('ka-GE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'ახლახან';
  if (mins < 60) return `${mins} წუთის წინ`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} საათის წინ`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} დღის წინ`;
  return formatDate(iso);
}

export function progressPercent(collected: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((collected / target) * 100));
}

export function fulfillmentLabel(type: string): string {
  switch (type) {
    case 'physical':
      return 'ფიზიკური საჩუქარი';
    case 'financial':
      return 'ფინანსური დახმარება';
    case 'both':
      return 'ორივე';
    default:
      return type;
  }
}

export function statusLabel(status: string): string {
  switch (status) {
    case 'pending':
      return 'მოლოდინში';
    case 'active':
      return 'აქტიური';
    case 'completed':
      return 'შესრულებული';
    case 'cancelled':
      return 'გაუქმებული';
    case 'rejected':
      return 'უარყოფილი';
    case 'suspended':
      return 'შეჩერებული';
    default:
      return status;
  }
}
