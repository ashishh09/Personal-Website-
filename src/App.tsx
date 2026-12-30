import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { usePortfolioState } from './hooks/usePortfolioState';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ExperienceSection } from './components/ExperienceSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { EducationSection } from './components/EducationSection';
import { CertificationsSection } from './components/CertificationsSection';
import { GitHubSection } from './components/GitHubSection';
import { InteractiveTerminal } from './components/InteractiveTerminal';
import { ContactSection } from './components/ContactSection';
import { ResumeModal } from './components/ResumeModal';
import { Footer } from './components/Footer';

const TRACKED_SECTIONS = [
  'home',
  'about',
  'experience',
  'skills',
  'projects',
  'education',
  'certifications',
  'contact',
];

export default function App() {
  const {
    data,
    setProfilePhoto,
    updateResume,
    saveExperience,
    deleteExperience,
    saveProject,
    deleteProject,
    saveCertification,
    deleteCertification,
  } = usePortfolioState();

  const [activeSection, setActiveSection] = useState('home');
  const [resumeOpen, setResumeOpen] = useState(false);

  useEffect(() => {
    const elements = TRACKED_SECTIONS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0B0D10] text-[#F5F5F5]">
        <Navbar activeSection={activeSection} onOpenResume={() => setResumeOpen(true)} />

        <main>
          <HeroSection />
          <AboutSection
            profilePhoto={data.profilePhoto}
            onUpdatePhoto={setProfilePhoto}
            onOpenResume={() => setResumeOpen(true)}
          />
          <ExperienceSection
            experiences={data.experiences}
            onSave={saveExperience}
            onDelete={deleteExperience}
          />
          <SkillsSection />
          <ProjectsSection
            projects={data.projects}
            onSave={saveProject}
            onDelete={deleteProject}
          />
          <EducationSection />
          <CertificationsSection
            certifications={data.certifications}
            onSave={saveCertification}
            onDelete={deleteCertification}
          />
          <GitHubSection />
          <InteractiveTerminal projects={data.projects} experiences={data.experiences} />
          <ContactSection />
        </main>

        <Footer />

        <ResumeModal
          open={resumeOpen}
          resume={data.resume}
          onClose={() => setResumeOpen(false)}
          onSave={updateResume}
        />
      </div>
    </MotionConfig>
  );
}
