export const PLATFORMS = [
  'LINKEDIN',
  'NAUKRI',
  'INDEED',
  'WELLFOUND',
  'INTERNSHALA',
  'COMPANY_WEBSITE',
  'OTHER',
];

export const PLATFORM_LABELS = {
  LINKEDIN: 'LinkedIn',
  NAUKRI: 'Naukri',
  INDEED: 'Indeed',
  WELLFOUND: 'Wellfound',
  INTERNSHALA: 'Internshala',
  COMPANY_WEBSITE: 'Company Site',
  OTHER: 'Other',
};

export const JOB_TYPES = ['INTERNSHIP', 'FULL_TIME', 'PART_TIME', 'CONTRACT'];

export const JOB_TYPE_LABELS = {
  INTERNSHIP: 'Internship',
  FULL_TIME: 'Full-Time',
  PART_TIME: 'Part-Time',
  CONTRACT: 'Contract',
};

export const APPLICATION_STATUSES = [
  'BOOKMARKED',
  'APPLIED',
  'ASSESSMENT',
  'INTERVIEW',
  'OFFER',
  'REJECTED',
];

export const STATUS_LABELS = {
  BOOKMARKED: 'Bookmarked',
  APPLIED: 'Applied',
  ASSESSMENT: 'Assessment',
  INTERVIEW: 'Interview',
  OFFER: 'Offer',
  REJECTED: 'Rejected',
};

export const STATUS_BADGE_CLASSES = {
  BOOKMARKED: 'bg-slate-100 text-slate-700 border-slate-200',
  APPLIED: 'bg-brand-light text-brand border-brand/20',
  ASSESSMENT: 'bg-amber-50 text-amber-800 border-amber-200',
  INTERVIEW: 'bg-accent-light text-accent border-accent/20',
  OFFER: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

export const PRIORITY_LABELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
};

export const PRIORITY_BADGE_CLASSES = {
  LOW: 'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-amber-50 text-amber-700',
  HIGH: 'bg-accent-light text-accent',
};

export const INTERVIEW_OUTCOMES = [
  'PENDING',
  'PASSED',
  'FAILED',
  'CANCELLED',
  'RESCHEDULED',
];

export const OUTCOME_BADGE_CLASSES = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  PASSED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
  CANCELLED: 'bg-slate-100 text-slate-600 border-slate-200',
  RESCHEDULED: 'bg-brand-light text-brand border-brand/20',
};
