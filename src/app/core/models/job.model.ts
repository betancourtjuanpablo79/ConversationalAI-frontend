export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salaryRange?: string;
  description: string;
  requirements: string[];
  benefits?: string[];
  url: string;
  source: JobSource;
  postedDate: Date;
  expirationDate?: Date;
  employmentType: EmploymentType;
  experienceLevel: ExperienceLevel;
  remote: boolean;
}

export enum JobSource {
  Indeed = 'Indeed',
  LinkedIn = 'LinkedIn',
  Glassdoor = 'Glassdoor',
  Monster = 'Monster',
  ZipRecruiter = 'ZipRecruiter'
}

export enum EmploymentType {
  FullTime = 'Full-Time',
  PartTime = 'Part-Time',
  Contract = 'Contract',
  Temporary = 'Temporary',
  Internship = 'Internship'
}

export enum ExperienceLevel {
  EntryLevel = 'Entry Level',
  MidLevel = 'Mid Level',
  SeniorLevel = 'Senior Level',
  Executive = 'Executive'
}

export interface JobSearchRequest {
  query: string;
  location?: string;
  sources?: JobSource[];
  employmentType?: EmploymentType[];
  experienceLevel?: ExperienceLevel[];
  remote?: boolean;
  salaryMin?: number;
  pageSize?: number;
  pageNumber?: number;
}

export interface JobSearchResponse {
  jobs: Job[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  hasMore: boolean;
}
