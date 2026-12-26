export const STORAGE_KEY = 'planweds_suite_v1';
export const SCHEMA_VERSION = 1;

export const EVENT_KEYS = ['mehendi', 'nikkah', 'reception'];

export const EVENT_META_SHORT = {
  mehendi: { key: 'mehendi', short: 'M', label: 'Mehendi Night', dateLabel: 'Jan 23, 2027', color: '#C28C8C', softBg: '#F6ECEC', textClass: 'text-[#965C5C]' },
  nikkah: { key: 'nikkah', short: 'N', label: 'Nikkah', dateLabel: 'Jan 24, 2027', color: '#6B7F73', softBg: '#EBF0EC', textClass: 'text-[#485C50]' },
  reception: { key: 'reception', short: 'R', label: 'Reception', dateLabel: 'Jan 24, 2027', color: '#C5A059', softBg: '#F7F1E3', textClass: 'text-[#8C6C30]' },
};

export const GUEST_TYPES = ['Family', 'Individual'];
export const GUEST_SIDES = ['Bride', 'Groom', 'Mutual'];
export const GUEST_CATEGORIES = ['Relatives', 'Friends', 'Colleagues', 'Neighbors', 'VIP', 'Others'];
export const RSVP_STATUSES = ['Pending', 'Confirmed', 'Declined'];
export const INVITATION_STATUSES = ['Not Sent', 'Card Printed', 'Digital Sent', 'Hand Delivered'];

export const EXPENSE_CATEGORIES = [
  'Venue',
  'Catering',
  'Decor',
  'Photography & Video',
  'Mehendi & Makeup',
  'Attire & Jewelry',
  'Invitations',
  'Sound & Lighting',
  'Transport & Stay',
  'Gifts & Favors',
  'Miscellaneous',
];

export const VENDOR_SERVICES = [
  'Catering',
  'Photography',
  'Videography',
  'Decor',
  'Mehendi Artist',
  'Makeup',
  'Venue',
  'Sound/Lighting',
  'Transport',
];

export const CHECKLIST_CATEGORIES = [
  'Invitations',
  'Venue & Decor',
  'Catering',
  'Attire & Jewelry',
  'Photography',
  'Logistics',
];

export const PRIORITY_LEVELS = ['High', 'Medium', 'Low'];

export const SHOPPING_EVENTS = ['Mehendi', 'Nikkah', 'Reception', 'General'];
export const SHOPPING_STATUSES = ['To Buy', 'Ordered', 'Trial Done', 'Ready'];
export const SHOPPING_CATEGORIES = [
  'Outfit',
  'Jewelry',
  'Accessories',
  'Footwear',
  'Skincare & Grooming',
  'Fragrance & Extras',
];

export const CURRENCY_OPTIONS = [
  { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
  { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD ($)' },
  { code: 'GBP', symbol: '£', locale: 'en-GB', label: 'GBP (£)' },
  { code: 'AED', symbol: 'AED ', locale: 'en-AE', label: 'AED' },
  { code: 'PKR', symbol: 'Rs ', locale: 'en-PK', label: 'PKR (Rs)' },
];

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', group: 'Core', icon: 'LayoutDashboard' },
  { id: 'guests', label: 'Guest List', group: 'Core', icon: 'Users' },
  { id: 'invitations', label: 'Invitations', group: 'Core', icon: 'Send' },
  { id: 'events', label: 'Events', group: 'Planning', icon: 'CalendarHeart' },
  { id: 'catering', label: 'Catering', group: 'Planning', icon: 'UtensilsCrossed' },
  { id: 'budget', label: 'Budget', group: 'Finance', icon: 'Wallet' },
  { id: 'vendors', label: 'Vendors', group: 'Finance', icon: 'Briefcase' },
  { id: 'checklist', label: 'Checklist', group: 'Prep', icon: 'CheckSquare' },
  { id: 'shopping', label: 'Bridal Prep', group: 'Prep', icon: 'Sparkles' },
  { id: 'reports', label: 'Reports', group: 'Insights', icon: 'BarChart3' },
  { id: 'backup', label: 'Data & Backup', group: 'Insights', icon: 'Database' },
];
