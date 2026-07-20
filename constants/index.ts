export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  PRIVACY: '/privacy-policy',
  TERMS: '/terms',
  JOB_DETAIL: (id: string | number) => `/job-description/${id}`,
};

export const THEME_COLORS = {
  light: {
    primary: '#3b82f6',
    secondary: '#6366f1',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    background: '#f8fafc',
    surface: '#ffffff',
    textPrimary: '#0f172a',
    textSecondary: '#475569',
    border: '#e2e8f0',
    hover: '#f1f5f9',
  },
  dark: {
    primary: '#60a5fa',
    secondary: '#818cf8',
    success: '#34d399',
    warning: '#fbbf24',
    error: '#f87171',
    background: '#0f172a',
    surface: '#1e293b',
    textPrimary: '#f8fafc',
    textSecondary: '#cbd5e1',
    border: '#334155',
    hover: '#1e293b',
  },
};

export const JOB_CATEGORIES = [
  { value: 'fresher', label: 'Fresher Jobs' },
  { value: 'internship', label: 'Internships' },
  { value: 'experience', label: 'Experienced Roles' },
];

export const STATUS_BADGES = {
  hiring: { label: 'Hiring', color: 'success' },
  closed: { label: 'Closed', color: 'danger' },
  pending: { label: 'Pending', color: 'warning' },
};

export const PAGE_LABELS = {
  BRAND_HASH: '#',
  BRAND_FIRST: 'Daily',
  BRAND_SECOND: 'Jobs',
  SEARCH_PLACEHOLDER: 'Search by location, role, or category...',
  ABOUT_TITLE: 'About Us',
  PRIVACY_TITLE: 'Privacy Policy',
  TERMS_TITLE: 'Terms & Conditions',
};
