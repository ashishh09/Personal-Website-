import { useEffect, useState } from 'react';
import { Github, Linkedin, Menu, X } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
] as const;

interface NavbarProps {
  activeSection: string;
  onOpenResume: () => void;
}

export function Navbar({ activeSection, onOpenResume }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${
        scrolled
          ? 'border-[#252B34] bg-[#0B0D10]/90 backdrop-blur-md'
          : 'border-[#252B34]/60 bg-[#0B0D10]/75 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8">
        {/* Brand */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-[#F5F5F5] transition-colors hover:text-[#568BFF]"
        >
          {PERSONAL_INFO.shortName}
        </a>

        {/* Desktop nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 xl:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`relative shrink-0 whitespace-nowrap py-1 text-[13px] font-medium transition-colors duration-150 ${
                  isActive ? 'text-[#F5F5F5]' : 'text-[#9299A3] hover:text-[#F5F5F5]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#568BFF]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2.5">
          <a
            href={PERSONAL_INFO.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[#252B34] text-[#9299A3] transition-colors hover:border-[#3A4352] hover:text-[#F5F5F5] sm:flex"
          >
            <Linkedin className="h-4 w-4" />
          </a>
          <a
            href={PERSONAL_INFO.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[#252B34] text-[#9299A3] transition-colors hover:border-[#3A4352] hover:text-[#F5F5F5] sm:flex"
          >
            <Github className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={onOpenResume}
            className="hidden h-9 shrink-0 items-center whitespace-nowrap rounded-lg bg-[#568BFF] px-4 text-[13px] font-semibold text-[#0B0D10] transition-colors hover:bg-[#6E9CFF] sm:inline-flex"
          >
            Resume
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#252B34] text-[#F5F5F5] transition-colors hover:border-[#3A4352] xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#252B34] bg-[#0B0D10] px-5 pb-6 pt-3 xl:hidden">
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-1 sm:grid-cols-4">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#151A21] text-[#568BFF]'
                      : 'text-[#9299A3] hover:bg-[#11151B] hover:text-[#F5F5F5]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#252B34] pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenResume();
              }}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#568BFF] px-4 text-sm font-semibold text-[#0B0D10] transition-colors hover:bg-[#6E9CFF]"
            >
              Resume
            </button>
            <a
              href={PERSONAL_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#252B34] text-[#9299A3] transition-colors hover:text-[#F5F5F5]"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#252B34] text-[#9299A3] transition-colors hover:text-[#F5F5F5]"
            >
              <Github className="h-4 w-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
