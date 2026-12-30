import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, ExternalLink, ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { CertificationItem } from '../types/portfolio';
import { isValidImageDataOrUrl, normalizeHttpUrl } from '../utils/url';

interface CertificationsSectionProps {
  certifications: CertificationItem[];
  onSave: (item: CertificationItem) => void;
  onDelete: (id: string) => void;
}

export function CertificationsSection({
  certifications,
  onSave,
  onDelete,
}: CertificationsSectionProps) {
  const [editing, setEditing] = useState<CertificationItem | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const openEditor = (item?: CertificationItem) => {
    setEditing(
      item
        ? { ...item }
        : {
            id: `cert-${Date.now()}`,
            name: '',
            issuer: '',
            completionDate: '',
            imageUrl: '',
            verificationUrl: '',
          }
    );
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/') || !editing) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditing((prev) => (prev ? { ...prev, imageUrl: reader.result as string } : prev));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    onSave({
      ...editing,
      name: editing.name.trim(),
      issuer: editing.issuer.trim(),
      completionDate: editing.completionDate.trim(),
      verificationUrl: editing.verificationUrl.trim(),
    });
    setEditing(null);
  };

  return (
    <section
      id="certifications"
      className="border-b border-[#252B34]/70 bg-[#0B0D10] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[#568BFF]">Credentials</p>
            <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] text-[#F5F5F5]">
              Certifications &amp; Learning
            </h2>
          </div>

          <button
            type="button"
            onClick={() => openEditor()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#252B34] bg-[#151A21] px-4 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#3A4352] hover:bg-[#1B222C]"
          >
            <Plus className="h-3.5 w-3.5 text-[#568BFF]" />
            <span>Add Certificate</span>
          </button>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {certifications.map((cert, idx) => {
            const validVerify = normalizeHttpUrl(cert.verificationUrl);
            const hasImage = Boolean(cert.imageUrl) && isValidImageDataOrUrl(cert.imageUrl);

            return (
              <motion.article
                key={cert.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.03, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col rounded-xl border border-[#252B34] bg-[#151A21] p-5 transition-colors hover:border-[#3A4352]"
              >
                {hasImage && (
                  <div className="mb-4 aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#252B34] bg-[#0B0D10]">
                    <img
                      src={cert.imageUrl}
                      alt={`${cert.name} certificate`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Award className="h-4 w-4 shrink-0 text-[#568BFF]" aria-hidden="true" />
                    <h3 className="text-[15px] font-semibold text-[#F5F5F5]">{cert.name}</h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditor(cert)}
                      aria-label={`Edit ${cert.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-[#9299A3] hover:bg-[#0B0D10] hover:text-[#F5F5F5]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(cert.id)}
                      aria-label={`Delete ${cert.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-[#9299A3] hover:bg-[#0B0D10] hover:text-[#F5F5F5]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 text-xs text-[#9299A3]">
                  {cert.issuer || cert.completionDate ? (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      {cert.issuer && <span className="text-[#D0D5DD]">{cert.issuer}</span>}
                      {cert.issuer && cert.completionDate && (
                        <span aria-hidden="true" className="text-[#252B34]">
                          ·
                        </span>
                      )}
                      {cert.completionDate && (
                        <span className="tabular-nums">{cert.completionDate}</span>
                      )}
                    </div>
                  ) : (
                    <span>Issuer and date not added yet</span>
                  )}
                </div>

                <div className="mt-auto pt-4">
                  {validVerify ? (
                    <a
                      href={validVerify}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#568BFF] hover:text-[#7AA3FF]"
                    >
                      <span>Verify Certificate</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openEditor(cert)}
                      className="text-xs font-medium text-[#9299A3] transition-colors hover:text-[#F5F5F5]"
                    >
                      Add details →
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditing(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-[#252B34] bg-[#11151B] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#252B34] pb-4">
              <h3 className="text-base font-semibold text-[#F5F5F5]">
                {certifications.some((c) => c.id === editing.id)
                  ? 'Edit Certification'
                  : 'Add Certification'}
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
              <label className="block">
                <span className="text-xs font-medium text-[#9299A3]">Certificate Name *</span>
                <input
                  required
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] focus:border-[#568BFF] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#9299A3]">Issuing Organization</span>
                <input
                  type="text"
                  value={editing.issuer}
                  onChange={(e) => setEditing({ ...editing, issuer: e.target.value })}
                  placeholder="Enter organization name"
                  className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] focus:border-[#568BFF] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#9299A3]">Completion Date</span>
                <input
                  type="text"
                  value={editing.completionDate}
                  onChange={(e) => setEditing({ ...editing, completionDate: e.target.value })}
                  placeholder="e.g. Month Year"
                  className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] focus:border-[#568BFF] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#9299A3]">Verification URL</span>
                <input
                  type="url"
                  value={editing.verificationUrl}
                  onChange={(e) => setEditing({ ...editing, verificationUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2.5 text-sm text-[#F5F5F5] focus:border-[#568BFF] focus:outline-none"
                />
              </label>

              <div>
                <span className="text-xs font-medium text-[#9299A3]">Certificate Image</span>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#252B34] bg-[#0B0D10] px-3.5 text-xs font-medium text-[#F5F5F5] hover:border-[#3A4352]"
                  >
                    <ImagePlus className="h-3.5 w-3.5 text-[#568BFF]" />
                    <span>{editing.imageUrl ? 'Replace Image' : 'Upload Image'}</span>
                  </button>
                  {editing.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, imageUrl: '' })}
                      className="text-xs text-[#9299A3] hover:text-[#F5F5F5]"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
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
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
