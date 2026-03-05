export type Category = {
  id: string;
  label: string;
  icon: string;
  color: string;
};

export const CATEGORIES: Category[] = [
  { id: 'entertainment', label: 'Entertainment', icon: 'tv-outline', color: '#EF4444' },
  { id: 'music', label: 'Music', icon: 'musical-notes-outline', color: '#F59E0B' },
  { id: 'productivity', label: 'Productivity', icon: 'briefcase-outline', color: '#3B82F6' },
  { id: 'cloud', label: 'Cloud & Storage', icon: 'cloud-outline', color: '#06B6D4' },
  { id: 'gaming', label: 'Gaming', icon: 'game-controller-outline', color: '#8B5CF6' },
  { id: 'fitness', label: 'Fitness & Health', icon: 'fitness-outline', color: '#10B981' },
  { id: 'news', label: 'News & Reading', icon: 'newspaper-outline', color: '#F97316' },
  { id: 'education', label: 'Education', icon: 'school-outline', color: '#14B8A6' },
  { id: 'finance', label: 'Finance', icon: 'card-outline', color: '#22C55E' },
  { id: 'utilities', label: 'Utilities', icon: 'construct-outline', color: '#6B7280' },
  { id: 'communication', label: 'Communication', icon: 'chatbubbles-outline', color: '#EC4899' },
  { id: 'design', label: 'Design & Creative', icon: 'color-palette-outline', color: '#A855F7' },
  { id: 'developer', label: 'Developer Tools', icon: 'code-slash-outline', color: '#0EA5E9' },
  { id: 'vpn', label: 'VPN & Security', icon: 'shield-checkmark-outline', color: '#64748B' },
  { id: 'other', label: 'Other', icon: 'apps-outline', color: '#9CA3AF' },
];

export const getCategoryById = (id: string): Category => {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
};

export const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'TRY', symbol: '₺', name: 'Turkish Lira' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
];

export const getCurrencySymbol = (code: string): string => {
  return CURRENCIES.find((c) => c.code === code)?.symbol ?? code;
};

export const SUBSCRIPTION_COLORS = [
  '#EF4444',
  '#F59E0B',
  '#10B981',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
  '#06B6D4',
  '#F97316',
  '#14B8A6',
  '#6366F1',
  '#84CC16',
  '#A855F7',
];
