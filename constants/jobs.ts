export interface DiscoverMoreItem {
  label: string;
  href: string;
}

export type SocialChannelId = "whatsapp" | "telegram" | "instagram" | "linkedin";

export interface SocialFollowItem {
  id: SocialChannelId;
  label: string;
  href: string;
}

export const DISCOVER_MORE = {
  title: "Discover more",
  items: [
    { label: "Engineering Job Board", href: "/?type=fresher" },
    { label: "Trainee Program Listings", href: "/?type=trainee" },
    { label: "Internship Opportunities", href: "/?type=internship" },
    { label: "Remote & WFH Job Alerts", href: "/?mode=remote" },
    { label: "Experienced Tech Roles", href: "/?type=experience" },
  ] satisfies readonly DiscoverMoreItem[],
} as const;

export const FOLLOW_US = {
  title: "Follow Us",
  items: [
    {
      id: "whatsapp",
      label: "Join WhatsApp",
      href: process.env.NEXT_PUBLIC_WHATSAPP_URL ?? "https://whatsapp.com",
    },
    {
      id: "telegram",
      label: "Join Telegram",
      href: process.env.NEXT_PUBLIC_TELEGRAM_URL ?? "https://t.me",
    },
    {
      id: "instagram",
      label: "Instagram",
      href: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "https://instagram.com",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "https://linkedin.com",
    },
  ] satisfies readonly SocialFollowItem[],
} as const;

export const JOBS_FEED_COPY = {
  pageHeadingSrOnly: "DailyJobs - Latest Job Openings & Career Opportunities",
  sectionTitle: "Latest Openings",
  loadingMessage: "Loading job openings...",
  errorMessage: "Could not load job openings. Please try again.",
  retryLabel: "Retry",
  emptyTitle: "No openings match your current filters.",
  emptyResetLabel: "View all jobs",
  clearFiltersLabel: "Clear filters",
  filterResultPrefix: "Filtered results",
  searchLabel: "Search",
  locationLabel: "Location",
  locationPlaceholder: "City or state",
  searchPlaceholder: "Role, company or skill",
  searchSubmitLabel: "Search",
  moreFiltersLabel: "More filters",
  previousLabel: "Previous",
  nextLabel: "Next",
  pageLabel: "Page",
  ofLabel: "of",
  applyNowBadge: "Apply Now",
  uncategorizedLabel: "UNCATEGORIZED",
  viewJobPrefix: "View",
  deadlinePrefix: "Apply by",
  extraFilters: [
    { key: "company", label: "Company", placeholder: "Company name" },
    { key: "qualification", label: "Qualification", placeholder: "B.Tech / MCA" },
    { key: "batch", label: "Graduation year", placeholder: "2026" },
    { key: "mode", label: "Work mode", placeholder: "Remote" },
    { key: "type", label: "Category", placeholder: "Fresher" },
  ] as const,
} as const;
