import { useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { ExperienceItem } from '../types/portfolio';

interface ExperienceSectionProps {
  experiences: ExperienceItem[];
  onSave: (item: ExperienceItem) => void;
  onDelete: (id: string) => void;
}

const EMPTY_EXP: ExperienceItem = {
  id: '',
  role: '',
  company: '',
  location: '',
  joiningDate: '',
  duration: '',
  technologies: [],
  description: '',
  responsibilities: [],
};

export function ExperienceSection({
  experiences,
  onSave,
  onDelete,
}: ExperienceSectionProps) {
  const [editing, setEditing] = useState<ExperienceItem | null>(null);
  const [techInput, setTechInput] = useState('');
  const [respInput, setRespInput] = useState('');

  const openEditor = (item?: ExperienceItem) => {
    const base = item
      ? { ...item, technologies: [...item.technologies], responsibilities: [...item.responsibilities] }
      : { ...EMPTY_EXP, id: `exp-${Date.now()}` };
    setEditing(base);
    setTechInput(base.technologies.join(', '));
    setRespInput(base.responsibilities.join('\n'));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.role.trim() || !editing.company.trim()) return;
    onSave({
      ...editing,
      role: editing.role.trim(),
      company: editing.company.trim(),
      location: editing.location.trim(),
      joiningDate: editing.joiningDate.trim(),
      duration: editing.duration.trim(),
      description: editing.description.trim(),
      technologies: techInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      responsibilities: respInput
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean),
    });
    setEditing(null);
  };

  return (
    <section
      id="experience"
      className="border-b border-[#252B34]/70 bg-[#0B0D10] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[#568BFF]">Experience</p>
            <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] text-[#F5F5F5]">
              My Experience
            </h2>
          </div>

          <button
            type="button"
            onClick={() => openEditor()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#252B34] bg-[#151A21] px-4 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#3A4352] hover:bg-[#1B222C]"
          >
            <Plus className="h-3.5 w-3.5 text-[#568BFF]" />
            <span>Add Entry</span>
          </button>
        </div>

        {/* Vertical Timeline */}
        <div className="relative mt-12 pl-7 sm:pl-9">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-[7px] top-2 w-px bg-[#252B34] sm:left-[9px]"
          />

          <div className="space-y-6">
            {experiences.map((exp, idx) => (
              <motion.article
                key={exp.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="relative rounded-xl border border-[#252B34] bg-[#151A21] p-6 transition-colors hover:border-[#323B49] sm:p-7"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-8 h-3 w-3 rounded-full border-2 border-[#568BFF] bg-[#0B0D10] sm:-left-[31px]"
                />

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-[#F5F5F5]">{exp.role}</h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#9299A3]">
                      <span className="inline-flex items-center gap-1.5 text-[#D0D5DD]">
                        <Briefcase className="h-3.5 w-3.5 text-[#568BFF]" />
                        {exp.company}
                      </span>
                      {exp.location && (
                        <>
                          <span aria-hidden="true" className="text-[#252B34]">
                            ·
                          </span>
                          <span>{exp.location}</span>
                        </>
                      )}
                      {exp.joiningDate && (
                        <>
                          <span aria-hidden="true" className="text-[#252B34]">
                            ·
                          </span>
                          <span className="tabular-nums">Joined {exp.joiningDate}</span>
                        </>
                      )}
                      {exp.duration && (
                        <>
                          <span aria-hidden="true" className="text-[#252B34]">
                            ·
                          </span>
                          <span className="tabular-nums">{exp.duration}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditor(exp)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 text-xs font-medium text-[#D0D5DD] transition-colors hover:border-[#3A4352] hover:text-[#F5F5F5]"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                    {experiences.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDelete(exp.id)}
                        aria-label={`Remove ${exp.role}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#252B34] bg-[#0B0D10] text-[#9299A3] transition-colors hover:border-[#3A4352] hover:text-[#F5F5F5]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {exp.description ? (
                  <p className="mt-4 max-w-3xl text-[14px] leading-relaxed text-[#C8CFD8]">
                    {exp.description}
                  </p>
                ) : (
                  <p className="mt-4 text-sm text-[#9299A3]">
                    Duration, joining date, technologies, description, and responsibilities can be
                    added anytime using Edit.
                  </p>
                )}

                {exp.responsibilities.length > 0 && (
                  <ul className="mt-4 space-y-1.5 text-sm text-[#C8CFD8]">
                    {exp.responsibilities.map((r, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#568BFF]" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {exp.technologies.length > 0 && (
                  <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[#252B34] pt-4 text-xs text-[#9299A3]">
                    {exp.technologies.map((tech, i) => (
                      <span key={tech} className="inline-flex items-center gap-2.5">
                        {i > 0 && (
                          <span aria-hidden="true" className="text-[#252B34]">
                            ·
                          </span>
                        )}
                        <span className="text-[#D0D5DD]">{tech}</span>
                      </span>
                    ))}
                  </div>
                )}
              </motion.article>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exp-editor-title"
          onClick={() => setEditing(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#252B34] bg-[#11151B] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#252B34] pb-4">
              <h3 id="exp-editor-title" className="text-base font-semibold text-[#F5F5F5]">
                Edit Experience Entry
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9299A3] hover:bg-[#151A21] hover:text-[#F5F5F5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-[#9299A3]">Role *</span>
                  <input
                    required
                    type="text"
                    value={editing.role}
                    onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                    placeholder="e.g. Android Developer Intern"
                    className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#9299A3]">Company *</span>
                  <input
                    required
                    type="text"
                    value={editing.company}
                    onChange={(e) => setEditing({ ...editing, company: e.target.value })}
                    placeholder="e.g. Codeft Technologies"
                    className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-[#9299A3]">Location</span>
                  <input
                    type="text"
                    value={editing.location}
                    onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                    placeholder="Pune"
                    className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#9299A3]">Joining Date</span>
                  <input
                    type="text"
                    value={editing.joiningDate}
                    onChange={(e) => setEditing({ ...editing, joiningDate: e.target.value })}
                    placeholder="e.g. May 2026"
                    className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#9299A3]">Duration</span>
                  <input
                    type="text"
                    value={editing.duration}
                    onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
                    placeholder="e.g. 2 months"
                    className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-[#9299A3]">
                  Technologies Used (comma-separated)
                </span>
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="e.g. Java, Android Studio, Git"
                  className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#9299A3]">Work Description</span>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  placeholder="Brief overview of your internship work..."
                  className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#9299A3]">
                  Responsibilities (one per line)
                </span>
                <textarea
                  rows={3}
                  value={respInput}
                  onChange={(e) => setRespInput(e.target.value)}
                  placeholder="Add actual responsibilities here..."
                  className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
                />
              </label>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="min-h-[40px] rounded-lg border border-[#252B34] px-4 text-xs font-medium text-[#9299A3] hover:text-[#F5F5F5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-[#568BFF] px-5 text-xs font-semibold text-[#0B0D10] hover:bg-[#6E9CFF]"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
