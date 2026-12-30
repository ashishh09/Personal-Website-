import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Github,
  ImagePlus,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { ProjectVisual } from './ProjectVisual';
import { normalizeHttpUrl } from '../utils/url';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  onSave: (item: ProjectItem) => void;
  onDelete: (id: string) => void;
}

const EMPTY_PROJECT: ProjectItem = {
  id: '',
  title: '',
  description: '',
  techStack: [],
  githubUrl: '',
  liveDemoUrl: '',
  screenshotUrl: '',
  visualPreset: 'generic',
  category: 'Web',
};

export function ProjectsSection({ projects, onSave, onDelete }: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewing, setViewing] = useState<ProjectItem | null>(null);
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [techInput, setTechInput] = useState('');
  const screenshotInputRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(() => {
    const unique = new Set(projects.map((p) => p.category || 'Other'));
    return ['All', ...Array.from(unique)];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => (p.category || 'Other') === selectedCategory);
  }, [projects, selectedCategory]);

  const openEditor = (item?: ProjectItem) => {
    const base = item
      ? { ...item, techStack: [...item.techStack] }
      : { ...EMPTY_PROJECT, id: `proj-${Date.now()}` };
    setEditing(base);
    setTechInput(base.techStack.join(', '));
  };

  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/') || !editing) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditing((prev) => (prev ? { ...prev, screenshotUrl: reader.result as string } : prev));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    onSave({
      ...editing,
      title: editing.title.trim(),
      description: editing.description.trim(),
      category: editing.category.trim() || 'Web',
      githubUrl: editing.githubUrl.trim(),
      liveDemoUrl: editing.liveDemoUrl.trim(),
      techStack: techInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setEditing(null);
  };

  return (
    <section
      id="projects"
      className="border-b border-[#252B34]/70 bg-[#0B0D10] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[#568BFF]">Projects</p>
            <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] text-[#F5F5F5]">
              Selected Works
            </h2>
            <p className="mt-2 text-[15px] text-[#9299A3]">
              Some things I&apos;ve worked on and built.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openEditor()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#252B34] bg-[#151A21] px-4 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#3A4352] hover:bg-[#1B222C]"
          >
            <Plus className="h-3.5 w-3.5 text-[#568BFF]" />
            <span>Add Project</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
        {categories.length > 2 && (
          <div className="mt-8 inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#252B34] bg-[#11151B] p-1">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-md px-3.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#151A21] text-[#F5F5F5]'
                      : 'text-[#9299A3] hover:text-[#F5F5F5]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Project Cards Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {filtered.map((project, idx) => {
            const validGithub = normalizeHttpUrl(project.githubUrl);
            const validDemo = normalizeHttpUrl(project.liveDemoUrl);

            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#252B34] bg-[#151A21] transition-colors duration-200 hover:border-[#3A4352]"
              >
                <ProjectVisual project={project} />

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-[#9299A3]">
                        {project.category}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-[#F5F5F5]">
                        {project.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditor(project)}
                        aria-label={`Edit ${project.title}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#252B34] bg-[#0B0D10] text-[#9299A3] transition-colors hover:border-[#3A4352] hover:text-[#F5F5F5]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(project.id)}
                        aria-label={`Delete ${project.title}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#252B34] bg-[#0B0D10] text-[#9299A3] transition-colors hover:border-[#3A4352] hover:text-[#F5F5F5]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#C8CFD8]">
                    {project.description || 'Add a description for this project in Edit mode.'}
                  </p>

                  {project.techStack.length > 0 ? (
                    <p className="mt-4 text-xs text-[#9299A3]">
                      {project.techStack.join(' · ')}
                    </p>
                  ) : (
                    <p className="mt-4 text-xs text-[#6B7380]">
                      Tech stack not added yet
                    </p>
                  )}

                  <div className="mt-auto pt-6">
                    <div className="flex flex-wrap items-center gap-2.5 border-t border-[#252B34] pt-5">
                    <button
                      type="button"
                      onClick={() => setViewing(project)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#568BFF] px-4 text-xs font-semibold text-[#0B0D10] transition-colors hover:bg-[#6E9CFF]"
                    >
                      <span>View Project</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>

                    {validGithub ? (
                      <a
                        href={validGithub}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#252B34] bg-[#0B0D10] px-3.5 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#3A4352]"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        title="Add a valid GitHub URL via Edit"
                        className="inline-flex min-h-[38px] cursor-not-allowed items-center gap-1.5 rounded-lg border border-[#252B34]/70 bg-[#0B0D10]/60 px-3.5 text-xs font-medium text-[#6B7380]"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                      </button>
                    )}

                    {validDemo ? (
                      <a
                        href={validDemo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#252B34] bg-[#0B0D10] px-3.5 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#3A4352]"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        title="Add a valid Live Demo URL via Edit"
                        className="inline-flex min-h-[38px] cursor-not-allowed items-center gap-1.5 rounded-lg border border-[#252B34]/70 bg-[#0B0D10]/60 px-3.5 text-xs font-medium text-[#6B7380]"
                      >
                        <span>Live Demo</span>
                      </button>
                    )}
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="mt-10 rounded-xl border border-[#252B34] bg-[#151A21] p-10 text-center">
            <p className="text-sm text-[#9299A3]">No projects in this category yet.</p>
          </div>
        )}
      </div>

      {/* View Project Detail Modal */}
      {viewing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setViewing(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#252B34] bg-[#11151B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="group">
              <ProjectVisual project={viewing} />
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#568BFF]">{viewing.category}</p>
                  <h3 className="mt-1 text-2xl font-semibold text-[#F5F5F5]">{viewing.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setViewing(null)}
                  aria-label="Close project details"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#252B34] text-[#9299A3] hover:text-[#F5F5F5]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-[15px] leading-relaxed text-[#C8CFD8]">
                {viewing.description || 'No description added yet.'}
              </p>

              <div className="mt-5 border-t border-[#252B34] pt-4 text-xs text-[#9299A3]">
                <span className="font-medium text-[#F5F5F5]">Stack: </span>
                {viewing.techStack.length > 0
                  ? viewing.techStack.join(' · ')
                  : 'Not specified yet — click Edit Details to add.'}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {normalizeHttpUrl(viewing.githubUrl) && (
                  <a
                    href={normalizeHttpUrl(viewing.githubUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#568BFF] px-4 text-xs font-semibold text-[#0B0D10] hover:bg-[#6E9CFF]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>Open GitHub</span>
                  </a>
                )}
                {normalizeHttpUrl(viewing.liveDemoUrl) && (
                  <a
                    href={normalizeHttpUrl(viewing.liveDemoUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#252B34] bg-[#151A21] px-4 text-xs font-medium text-[#F5F5F5] hover:border-[#3A4352]"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const p = viewing;
                    setViewing(null);
                    openEditor(p);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#252B34] px-4 text-xs font-medium text-[#9299A3] hover:text-[#F5F5F5]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit Details</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Project Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditing(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#252B34] bg-[#11151B] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#252B34] pb-4">
              <h3 className="text-base font-semibold text-[#F5F5F5]">
                {projects.some((p) => p.id === editing.id) ? 'Edit Project' : 'Add Project'}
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
                  <span className="text-xs font-medium text-[#9299A3]">Project Title *</span>
                  <input
                    required
                    type="text"
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    placeholder="Project name"
                    className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] focus:border-[#568BFF] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#9299A3]">Category</span>
                  <input
                    type="text"
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    placeholder="e.g. Web, Platform"
                    className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] focus:border-[#568BFF] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-[#9299A3]">Description</span>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  placeholder="Concise project summary..."
                  className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] focus:border-[#568BFF] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#9299A3]">
                  Technology Stack (comma-separated)
                </span>
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="e.g. Java, MySQL, HTML, CSS"
                  className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] focus:border-[#568BFF] focus:outline-none"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-[#9299A3]">GitHub URL</span>
                  <input
                    type="url"
                    value={editing.githubUrl}
                    onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] focus:border-[#568BFF] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#9299A3]">Live Demo URL</span>
                  <input
                    type="url"
                    value={editing.liveDemoUrl}
                    onChange={(e) => setEditing({ ...editing, liveDemoUrl: e.target.value })}
                    placeholder="https://..."
                    className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] focus:border-[#568BFF] focus:outline-none"
                  />
                </label>
              </div>

              <div>
                <span className="text-xs font-medium text-[#9299A3]">Screenshot</span>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => screenshotInputRef.current?.click()}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#252B34] bg-[#0B0D10] px-3.5 text-xs font-medium text-[#F5F5F5] hover:border-[#3A4352]"
                  >
                    <ImagePlus className="h-3.5 w-3.5 text-[#568BFF]" />
                    <span>{editing.screenshotUrl ? 'Replace Image' : 'Upload Screenshot'}</span>
                  </button>
                  {editing.screenshotUrl && (
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, screenshotUrl: '' })}
                      className="text-xs text-[#9299A3] hover:text-[#F5F5F5]"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  ref={screenshotInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleScreenshotUpload}
                  className="sr-only"
                />
              </div>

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
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
