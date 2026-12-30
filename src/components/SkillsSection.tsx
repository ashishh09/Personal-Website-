import { motion } from 'framer-motion';
import { Code2, Compass, Database, Layout, Wrench } from 'lucide-react';
import { SKILL_GROUPS } from '../data/portfolioData';

const GROUP_ICONS: Record<string, typeof Code2> = {
  programming: Code2,
  frontend: Layout,
  database: Database,
  tools: Wrench,
  interests: Compass,
};

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="border-b border-[#252B34]/70 bg-[#11151B] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div>
          <p className="text-[13px] font-medium text-[#568BFF]">Skills</p>
          <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] text-[#F5F5F5]">
            Technologies I Work With
          </h2>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SKILL_GROUPS.map((group, idx) => {
            const Icon = GROUP_ICONS[group.id] ?? Code2;
            const isWide = group.id === 'interests';

            return (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className={`flex flex-col rounded-xl border border-[#252B34] bg-[#151A21] p-6 transition-colors duration-200 hover:border-[#3A4352] ${
                  isWide ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-[#F5F5F5]">{group.title}</h3>
                  <Icon className="h-4 w-4 text-[#568BFF]" aria-hidden="true" />
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#9299A3]">
                  {group.description}
                </p>

                <ul
                  className={`mt-6 border-t border-[#252B34] pt-4 ${
                    isWide
                      ? 'grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2'
                      : 'space-y-2.5'
                  }`}
                >
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center justify-between text-sm font-medium text-[#E5E9EF]"
                    >
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
