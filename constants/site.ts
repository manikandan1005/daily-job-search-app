export interface NavLinkItem {
  label: string;
  href: string;
  matchKey?: "type" | "mode" | "path";
  matchValue?: string;
}

export interface NavDropdownGroup {
  label: string;
  items: readonly NavLinkItem[];
}

export const SITE_BRAND = {
  openTag: "<",
  name: "dailyjobs",
  closeTag: "/>",
  footerFirst: "Daily",
  footerSecond: "Jobs",
  taglinePrefix: "provides the latest",
  taglineHighlightOne: "fresher & internship job updates",
  taglineMiddle: ". We ensure you get",
  taglineHighlightTwo: "verified opportunities",
  taglineSuffix: "to kick-start your career.",
  copyrightSuffix: "DailyJobs. All rights reserved.",
} as const;

export const PRIMARY_NAV_LINKS: readonly NavLinkItem[] = [
  { label: "Home", href: "/", matchKey: "path", matchValue: "/" },
  { label: "Freshers", href: "/?type=fresher", matchKey: "type", matchValue: "fresher" },
  { label: "Internships", href: "/?type=internship", matchKey: "type", matchValue: "internship" },
  { label: "Remote", href: "/?mode=remote", matchKey: "mode", matchValue: "remote" },
  { label: "Experienced", href: "/?type=experience", matchKey: "type", matchValue: "experience" },
  { label: "Off-Campus", href: "/?type=off-campus", matchKey: "type", matchValue: "off-campus" },
  { label: "Trainee", href: "/?type=trainee", matchKey: "type", matchValue: "trainee" },
] as const;

export const GUIDES_NAV_GROUP: NavDropdownGroup = {
  label: "Guides",
  items: [
    { label: "About Us", href: "/about", matchKey: "path", matchValue: "/about" },
    { label: "Privacy Policy", href: "/privacy-policy", matchKey: "path", matchValue: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms", matchKey: "path", matchValue: "/terms" },
  ],
} as const;

export const NAVBAR_UI = {
  navAriaLabel: "Main navigation",
  openMenuLabel: "Open menu",
  closeMenuLabel: "Close menu",
  openSearchLabel: "Search jobs",
  closeSearchLabel: "Close search",
  searchPlaceholder: "Search role, company, skill, or location...",
  searchSubmitLabel: "Search",
  themeToggleLightLabel: "Switch to light mode",
  themeToggleDarkLabel: "Switch to dark mode",
} as const;

export const FOOTER_COPY = {
  categoriesHeading: "Categories",
  quickLinksHeading: "Quick Links",
  categories: [
    { label: "Fresher Jobs", href: "/?type=fresher" },
    { label: "Internships", href: "/?type=internship" },
    { label: "Remote Roles", href: "/?mode=remote" },
    { label: "Experienced Roles", href: "/?type=experience" },
  ],
  quickLinks: [
    { label: "About Us", href: "/about" },
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy-policy" },
  ],
} as const;
