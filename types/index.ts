export type ThemeMode = 'light' | 'dark';

export interface Category {
  label: string;
  className: string;
}

export interface JobDetail {
  title: string;
  banner: string;
  categories: Category[];
  author: string;
  applyLink: string;
  description: string;
  overview: { label: string; value: string; icon?: string }[];
  responsibilities: string[];
  technicalSkills: string[];
  professionalSkills: string[];
  eligibility: { key: string; value: string }[];
  benefits: string[];
  careerGrowth: string[];
  preparationTips: string[];
  aboutCompany: string;
  tags: string[];
}

export interface Job {
  id: string;
  title: string;
  banner: string;
  categories: string[];
  date: string;
  location: string[];
  jobType: string[];
  created_date: string;
  job_detail?: JobDetail;
}

export interface ToastType {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  duration?: number;
}

export interface BreadcrumbItem {
  label: string;
  link?: string;
}

export interface TableColumn<T> {
  key: string;
  title: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
}
