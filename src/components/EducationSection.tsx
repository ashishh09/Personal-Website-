import { motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';

export function EducationSection() {
  return (
    <section
      id="education"
      className="border-b border-[#252B34]/70 bg-[#11151B] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div>
          <p className="text-[13px] font-medium text-[#568BFF]">Academic Background</p>
          <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] text-[#F5F5F5]">
            Education
          </h2>
        </div>

        <div className="relative mt-12 pl-7 sm:pl-9">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-[7px] top-2 w-px bg-[#252B34] sm:left-[9px]"
          />

          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative rounded-xl border border-[#252B34] bg-[#151A21] p-6 sm:p-7"
          >
            <span
              aria-hidden="true"
              className="absolute -left-[25px] top-8 h-3 w-3 rounded-full border-2 border-[#568BFF] bg-[#11151B] sm:-left-[31px]"
            />

            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-[#F5F5F5]">
                  B.Tech — Computer Science Engineering (Cyber Security)
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#9299A3]">
                  <span className="inline-flex items-center gap-1.5 text-[#D0D5DD]">
                    <GraduationCap className="h-4 w-4 text-[#568BFF]" />
                    {PERSONAL_INFO.universityShort}
                  </span>
                  <span aria-hidden="true" className="text-[#252B34]">
                    ·
                  </span>
                  <span>Chhatrapati Sambhajinagar, Maharashtra</span>
                </div>
              </div>

              <span className="text-sm font-medium text-[#568BFF] tabular-nums">
                Expected Graduation: {PERSONAL_INFO.expectedGraduation}
              </span>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
