export type Role = 'USER' | 'ADMIN';
export type WorkMode = 'REMOTE' | 'HYBRID' | 'ONSITE';
export type Seniority = 'TRAINEE' | 'JUNIOR' | 'MID' | 'SENIOR' | 'LEAD';
export type ContractType = 'FULL_TIME' | 'PART_TIME' | 'FREELANCE' | 'INTERNSHIP' | 'TEMPORARY';
export type JobSourceType = 'API' | 'RSS' | 'SCRAPER' | 'MANUAL' | 'COMPANY_CAREERS';

export type JobOfferStatus =
  | 'NEW' | 'VIEWED' | 'SAVED' | 'DISCARDED' | 'APPLIED'
  | 'INTERVIEW' | 'TECH_TEST' | 'OFFER_RECEIVED' | 'REJECTED' | 'ACCEPTED';

export type NotificationChannelType = 'EMAIL' | 'DISCORD' | 'TELEGRAM';

export interface User {
  id: string;
  email: string;
  role: Role;
}

export interface UserProfile {
  id: string;
  userId: string;
  name: string;
  location?: string;
  country?: string;
  desiredModes: WorkMode[];
  seniority?: Seniority;
  minSalary?: number;
  technologies: string[];
  languages: string[];
  sectors: string[];
  contractTypes: ContractType[];
  blockedKeywords: string[];
  blockedCompanies: string[];
  cvUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  bio?: string;
}

export interface ScoreFactor {
  factor: string;
  points: number;
  detail: string;
}

export interface ScoreExplanation {
  total: number;
  positives: ScoreFactor[];
  negatives: ScoreFactor[];
  summary: string;
}

export interface JobOffer {
  id: string;
  title: string;
  company: string;
  location?: string;
  mode?: WorkMode;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  description?: string;
  requirements?: string;
  url: string;
  publishedAt?: string;
  detectedAt: string;
  technologies: string[];
  seniority?: Seniority;
  source: { id: string; name: string; type: JobSourceType };
  userJobOffers?: {
    id: string;
    score: number;
    scoreExplanation: ScoreExplanation;
    status: JobOfferStatus;
    savedAt?: string;
    appliedAt?: string;
  }[];
}

export interface SearchPreference {
  id: string;
  name: string;
  keywords: string[];
  location?: string;
  modes: WorkMode[];
  seniority: Seniority[];
  minSalary?: number;
  sourceIds: string[];
  excludedKeywords: string[];
  notificationChannel?: NotificationChannelType;
  frequency: string;
  active: boolean;
  createdAt: string;
}

export interface ApplicationProcess {
  id: string;
  company: string;
  jobTitle?: string;
  status: JobOfferStatus;
  notes?: string;
  nextActionDate?: string;
  contactName?: string;
  contactEmail?: string;
  salary?: number;
  jobOffer?: { id: string; title: string; url: string };
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}
