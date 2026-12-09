export const formatINR = (val, fractionDigits = 0) => {
  return (
    '₹' +
    Number(val || 0).toLocaleString('en-IN', {
      maximumFractionDigits: fractionDigits,
    })
  );
};

export const formatCompactINR = (val) => {
  const num = Number(val || 0);
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)} K`;
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
};

export const formatCurrency = (amount, currency = 'INR') => {
  return `${currency} ${Number(amount || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const getInitials = (name) => {
  if (!name) return 'U';
  return name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
};

export const todayISODate = () => new Date().toISOString().split('T')[0];

export const EXPENSE_CATEGORIES = [
  { key: 'Software & Subscriptions', icon: '💻', color: '#818cf8' },
  { key: 'Hardware & Equipment', icon: '🖥️', color: '#22d3ee' },
  { key: 'Office & Rent', icon: '🏢', color: '#34d399' },
  { key: 'Travel & Meals', icon: '✈️', color: '#fbbf24' },
  { key: 'Marketing & Ads', icon: '📣', color: '#f472b6' },
  { key: 'Professional Fees', icon: '⚖️', color: '#a78bfa' },
  { key: 'Other', icon: '🧾', color: '#94a3b8' },
];

export const getCategoryIcon = (category) => {
  const found = EXPENSE_CATEGORIES.find((c) => c.key === category);
  return found ? found.icon : '🧾';
};

export const getCategoryColor = (category) => {
  const found = EXPENSE_CATEGORIES.find((c) => c.key === category);
  return found ? found.color : '#6366f1';
};
