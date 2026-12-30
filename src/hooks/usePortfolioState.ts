import { useCallback, useEffect, useState } from 'react';
import { INITIAL_PORTFOLIO_DATA } from '../data/portfolioData';
import type {
  CertificationItem,
  ExperienceItem,
  PortfolioData,
  ProjectItem,
  ResumeInfo,
} from '../types/portfolio';

const STORAGE_KEY = 'ashish_bhoite_portfolio_v1';

function loadInitialState(): PortfolioData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PORTFOLIO_DATA;
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      profilePhoto: typeof parsed.profilePhoto === 'string' ? parsed.profilePhoto : '',
      resume: {
        ...INITIAL_PORTFOLIO_DATA.resume,
        ...(parsed.resume ?? {}),
      },
      experiences: Array.isArray(parsed.experiences)
        ? parsed.experiences
        : INITIAL_PORTFOLIO_DATA.experiences,
      projects: Array.isArray(parsed.projects)
        ? parsed.projects
        : INITIAL_PORTFOLIO_DATA.projects,
      certifications: Array.isArray(parsed.certifications)
        ? parsed.certifications
        : INITIAL_PORTFOLIO_DATA.certifications,
    };
  } catch {
    return INITIAL_PORTFOLIO_DATA;
  }
}

export function usePortfolioState() {
  const [data, setData] = useState<PortfolioData>(() => loadInitialState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage quota may be reached if large images are uploaded; silently keep in memory.
    }
  }, [data]);

  const setProfilePhoto = useCallback((photoDataUrl: string) => {
    setData((prev) => ({ ...prev, profilePhoto: photoDataUrl }));
  }, []);

  const updateResume = useCallback((resume: ResumeInfo) => {
    setData((prev) => ({ ...prev, resume }));
  }, []);

  const saveExperience = useCallback((item: ExperienceItem) => {
    setData((prev) => {
      const exists = prev.experiences.some((e) => e.id === item.id);
      return {
        ...prev,
        experiences: exists
          ? prev.experiences.map((e) => (e.id === item.id ? item : e))
          : [...prev.experiences, item],
      };
    });
  }, []);

  const deleteExperience = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((e) => e.id !== id),
    }));
  }, []);

  const saveProject = useCallback((item: ProjectItem) => {
    setData((prev) => {
      const exists = prev.projects.some((p) => p.id === item.id);
      return {
        ...prev,
        projects: exists
          ? prev.projects.map((p) => (p.id === item.id ? item : p))
          : [item, ...prev.projects],
      };
    });
  }, []);

  const deleteProject = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  }, []);

  const saveCertification = useCallback((item: CertificationItem) => {
    setData((prev) => {
      const exists = prev.certifications.some((c) => c.id === item.id);
      return {
        ...prev,
        certifications: exists
          ? prev.certifications.map((c) => (c.id === item.id ? item : c))
          : [...prev.certifications, item],
      };
    });
  }, []);

  const deleteCertification = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((c) => c.id !== id),
    }));
  }, []);

  return {
    data,
    setProfilePhoto,
    updateResume,
    saveExperience,
    deleteExperience,
    saveProject,
    deleteProject,
    saveCertification,
    deleteCertification,
  };
}
