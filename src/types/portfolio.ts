export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  joiningDate: string;
  duration: string;
  technologies: string[];
  description: string;
  responsibilities: string[];
}

export type ProjectVisualPreset =
  | 'shopease'
  | 'helping-hands'
  | 'assignment-tracker'
  | 'sparkle-clean'
  | 'generic';

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  githubUrl: string;
  liveDemoUrl: string;
  screenshotUrl: string;
  visualPreset: ProjectVisualPreset;
  category: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  completionDate: string;
  imageUrl: string;
  verificationUrl: string;
}

export interface ResumeInfo {
  label: string;
  url: string;
  fileDataUrl: string;
  fileName: string;
  isActualResume: boolean;
}

export interface PortfolioData {
  profilePhoto: string;
  resume: ResumeInfo;
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
}

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

export interface GitHubRepo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  homepage: string | null;
}
