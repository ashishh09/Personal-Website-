import { useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, FileText, Trash2, Upload, X } from 'lucide-react';
import type { ResumeInfo } from '../types/portfolio';
import { normalizeHttpUrl } from '../utils/url';

interface ResumeModalProps {
  open: boolean;
  resume: ResumeInfo;
  onClose: () => void;
  onSave: (next: ResumeInfo) => void;
}

export function ResumeModal({ open, resume, onClose, onSave }: ResumeModalProps) {
  const [urlDraft, setUrlDraft] = useState(resume.url);
  const [isActualDraft, setIsActualDraft] = useState(resume.isActualResume);
  const [labelDraft, setLabelDraft] = useState(resume.label);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setUrlDraft(resume.url);
      setIsActualDraft(resume.isActualResume);
      setLabelDraft(resume.label);
    }
  }, [open, resume.url, resume.isActualResume, resume.label]);

  if (!open) return null;

  const validExternalUrl = normalizeHttpUrl(resume.url);
  const hasFile = Boolean(resume.fileDataUrl);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSave({
          ...resume,
          fileDataUrl: reader.result,
          fileName: file.name,
          isActualResume: true,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveLink = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...resume,
      url: urlDraft.trim(),
      label: labelDraft.trim() || (isActualDraft ? 'Resume' : 'Additional Resource'),
      isActualResume: isActualDraft,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-[#252B34] bg-[#11151B] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#252B34] pb-4">
          <div className="flex items-center gap-2.5">
            <FileText className="h-4 w-4 text-[#568BFF]" />
            <h3 id="resume-modal-title" className="text-base font-semibold text-[#F5F5F5]">
              {resume.isActualResume ? 'Resume' : 'Additional Resource'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9299A3] hover:bg-[#151A21] hover:text-[#F5F5F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Active Resume / Resource Status */}
          {hasFile || validExternalUrl ? (
            <div className="rounded-lg border border-[#252B34] bg-[#151A21] p-4">
              <p className="text-sm font-medium text-[#F5F5F5]">
                {hasFile ? resume.fileName : resume.label}
              </p>
              <p className="mt-1 text-xs text-[#9299A3]">
                {resume.isActualResume
                  ? 'Configured as your Resume'
                  : 'Labeled as an Additional Resource (not a resume)'}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {hasFile && (
                  <a
                    href={resume.fileDataUrl}
                    download={resume.fileName || 'Ashish-Bhoite-Resume.pdf'}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#568BFF] px-4 text-xs font-semibold text-[#0B0D10] hover:bg-[#6E9CFF]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download File</span>
                  </a>
                )}
                {validExternalUrl && (
                  <a
                    href={validExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#252B34] bg-[#0B0D10] px-4 text-xs font-medium text-[#F5F5F5] hover:border-[#3A4352]"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#568BFF]" />
                    <span>Open Link</span>
                  </a>
                )}
                {hasFile && (
                  <button
                    type="button"
                    onClick={() => onSave({ ...resume, fileDataUrl: '', fileName: '' })}
                    aria-label="Remove uploaded file"
                    className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-[#252B34] bg-[#0B0D10] text-[#9299A3] hover:text-[#F5F5F5]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-[#252B34] bg-[#151A21] p-4 text-xs leading-relaxed text-[#9299A3]">
              No resume file or Google Drive link is attached yet. Upload your PDF resume or paste
              your Google Drive link below so recruiters can access it directly.
            </div>
          )}

          {/* Upload PDF */}
          <div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[#252B34] bg-[#0B0D10] px-4 text-xs font-medium text-[#F5F5F5] hover:border-[#3A4352]"
            >
              <Upload className="h-3.5 w-3.5 text-[#568BFF]" />
              <span>{hasFile ? 'Replace Resume File (PDF)' : 'Upload Resume File (PDF)'}</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </div>

          {/* Paste Google Drive / External Resource URL */}
          <form onSubmit={handleSaveLink} className="space-y-3 border-t border-[#252B34] pt-4">
            <label className="block">
              <span className="text-xs font-medium text-[#9299A3]">
                Google Drive or Resume URL
              </span>
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[#9299A3]">Display Label</span>
              <input
                type="text"
                value={labelDraft}
                onChange={(e) => setLabelDraft(e.target.value)}
                placeholder={isActualDraft ? 'Resume' : 'Additional Resource'}
                className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3 py-2 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
              />
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#C8CFD8]">
              <input
                type="checkbox"
                checked={isActualDraft}
                onChange={(e) => setIsActualDraft(e.target.checked)}
                className="h-4 w-4 rounded border-[#252B34] bg-[#0B0D10] accent-[#568BFF]"
              />
              <span>This link is actually my resume (uncheck to label as Additional Resource)</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[38px] rounded-lg border border-[#252B34] px-4 text-xs font-medium text-[#9299A3] hover:text-[#F5F5F5]"
              >
                Close
              </button>
              <button
                type="submit"
                className="min-h-[38px] rounded-lg bg-[#568BFF] px-4 text-xs font-semibold text-[#0B0D10] hover:bg-[#6E9CFF]"
              >
                Save Link
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
