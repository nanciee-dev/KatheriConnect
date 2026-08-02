const STATUS_STYLES = {
  CREATED: { bg: '#EFE9D8', color: '#5C5248' },
  PAYMENT_PENDING: { bg: '#F3E2C2', color: '#A6721F' },
  PAID: { bg: '#DCE9DD', color: '#3D6B4A' },
  SHIPPED: { bg: '#DCE4EF', color: '#1D3557' },
  DELIVERED: { bg: '#D6E8D8', color: '#2E5236' },
  CANCELLED: { bg: '#F0DAD6', color: '#A3382E' },
  PAYMENT_FAILED: { bg: '#F0DAD6', color: '#A3382E' },
  PENDING: { bg: '#F3E2C2', color: '#A6721F' },
  SUCCESS: { bg: '#DCE9DD', color: '#3D6B4A' },
  FAILED: { bg: '#F0DAD6', color: '#A3382E' },
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || { bg: '#EFE9D8', color: '#5C5248' };
  return (
    <span className="badge" style={{ background: style.bg, color: style.color }}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}
