export const ROUTES = {
  HOME: "/",
  ABOUT: "/about",
  PRIVACY: "/privacy-policy",
  TERMS: "/terms",
  JOB_DETAIL: (id: string | number) => `/job-description/${id}`,
} as const;

export const THEME_COLORS = {
  light: {
    primary: "#CC5500",
    secondary: "#9CAF88",
    success: "#456337",
    warning: "#a74400",
    error: "#9d3411",
    background: "#f4f6ef",
    surface: "#ffffff",
    textPrimary: "#192017",
    textSecondary: "#484e46",
    border: "#A7A7A7",
    hover: "#e7eddf",
  },
  dark: {
    primary: "#e07a34",
    secondary: "#9CAF88",
    success: "#82a86e",
    warning: "#e07a34",
    error: "#e57354",
    background: "#121710",
    surface: "#20281d",
    textPrimary: "#f4f6ef",
    textSecondary: "#cbd2c5",
    border: "#313b2d",
    hover: "#283224",
  },
} as const;

export const JOB_CATEGORIES = [
  { value: "fresher", label: "Fresher Jobs" },
  { value: "internship", label: "Internships" },
  { value: "experience", label: "Experienced Roles" },
] as const;

export const STATUS_BADGES = {
  hiring: { label: "Hiring", color: "success" },
  closed: { label: "Closed", color: "danger" },
  pending: { label: "Pending", color: "warning" },
} as const;

export const PAGE_LABELS = {
  BRAND_HASH: "#",
  BRAND_FIRST: "Daily",
  BRAND_SECOND: "Jobs",
  SEARCH_PLACEHOLDER: "Search by location, role, or category...",
  ABOUT_TITLE: "About Us",
  PRIVACY_TITLE: "Privacy Policy",
  TERMS_TITLE: "Terms & Conditions",
} as const;
