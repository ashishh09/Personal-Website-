import { Github, Instagram, Linkedin, Mail } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#252B34] bg-[#0B0D10] py-10">
      <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
        <div>
          <p className="text-sm font-semibold text-[#F5F5F5]">{PERSONAL_INFO.fullName}</p>
          <p className="mt-1 text-xs text-[#9299A3]">
            © {year} · {PERSONAL_INFO.location}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={`mailto:${PERSONAL_INFO.email}`}
            aria-label="Email Ashish"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#252B34] text-[#9299A3] transition-colors hover:border-[#3A4352] hover:text-[#F5F5F5]"
          >
            <Mail className="h-4 w-4" />
          </a>
          <a
            href={PERSONAL_INFO.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#252B34] text-[#9299A3] transition-colors hover:border-[#3A4352] hover:text-[#F5F5F5]"
          >
            <Linkedin className="h-4 w-4" />
          </a>
          <a
            href={PERSONAL_INFO.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#252B34] text-[#9299A3] transition-colors hover:border-[#3A4352] hover:text-[#F5F5F5]"
          >
            <Github className="h-4 w-4" />
          </a>
          <a
            href={PERSONAL_INFO.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#252B34] text-[#9299A3] transition-colors hover:border-[#3A4352] hover:text-[#F5F5F5]"
          >
            <Instagram className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
