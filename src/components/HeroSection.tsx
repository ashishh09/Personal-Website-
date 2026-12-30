import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { HeroWorkspace3D } from './HeroWorkspace3D';
import { PERSONAL_INFO } from '../data/portfolioData';

export function HeroSection() {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative border-b border-[#252B34]/70 bg-[#0B0D10] pb-16 pt-28 sm:pb-20 sm:pt-32 lg:pb-24 lg:pt-36"
    >
      <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Left copy */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <p className="text-[13px] font-medium tracking-[0.04em] text-[#9299A3]">
            Hello, I&apos;m Ashish Bhoite
            <span aria-hidden="true" className="mx-2 text-[#252B34]">
              ·
            </span>
            <span className="text-[#568BFF]">Open to Internship Opportunities</span>
          </p>

          <h1
            className="mt-5 text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#F5F5F5]"
            style={{ textWrap: 'balance' }}
          >
            Building Digital Experiences That Matter.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#D0D5DD] sm:text-lg">
            I&apos;m Ashish, a software developer passionate about Java, backend technologies,
            DevOps and Machine Learning.
          </p>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#9299A3]">
            Computer Science Engineering student who enjoys turning ideas into practical
            applications, exploring new technologies and solving real-world problems through code.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => scrollToSection('projects')}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#568BFF] px-6 py-2.5 text-sm font-semibold text-[#0B0D10] transition-colors duration-150 hover:bg-[#6E9CFF]"
            >
              <span>Explore My Work</span>
              <ArrowDownRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#252B34] bg-[#151A21] px-6 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors duration-150 hover:border-[#3A4352] hover:bg-[#1A2029]"
            >
              <span>Let&apos;s Connect</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#252B34] pt-6 text-xs text-[#9299A3]">
            <span>{PERSONAL_INFO.universityShort}</span>
            <span aria-hidden="true" className="text-[#252B34]">
              /
            </span>
            <span>{PERSONAL_INFO.shortLocation}</span>
            <span aria-hidden="true" className="text-[#252B34]">
              /
            </span>
            <span className="tabular-nums">Class of {PERSONAL_INFO.expectedGraduation}</span>
          </div>
        </motion.div>

        {/* Right 3D interactive developer workspace */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <HeroWorkspace3D />
        </motion.div>
      </div>
    </section>
  );
}
