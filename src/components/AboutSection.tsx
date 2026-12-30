import { useRef } from 'react';
import { motion } from 'framer-motion';
import { FileText, ImagePlus, Trash2, User } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';

interface AboutSectionProps {
  profilePhoto: string;
  onUpdatePhoto: (dataUrl: string) => void;
  onOpenResume: () => void;
}

const INFO_ITEMS = [
  { label: 'Name', value: PERSONAL_INFO.fullName },
  { label: 'Education', value: PERSONAL_INFO.educationShort },
  { label: 'University', value: PERSONAL_INFO.universityShort },
  { label: 'Location', value: PERSONAL_INFO.shortLocation },
  { label: 'Graduation', value: PERSONAL_INFO.expectedGraduation },
];

export function AboutSection({
  profilePhoto,
  onUpdatePhoto,
  onOpenResume,
}: AboutSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdatePhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <section
      id="about"
      className="border-b border-[#252B34]/70 bg-[#11151B] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-14"
        >
          {/* Left: Editable Portrait Frame */}
          <div className="flex flex-col lg:col-span-5">
            <div className="relative flex min-h-[340px] flex-1 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#252B34] bg-[#151A21] p-6">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt={PERSONAL_INFO.fullName}
                  referrerPolicy="no-referrer"
                  className="h-full max-h-[460px] w-full rounded-lg object-cover object-top"
                />
              ) : (
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#252B34] bg-[#0B0D10] text-[#9299A3]">
                    <User className="h-10 w-10 stroke-[1.5]" />
                  </div>
                  <p className="mt-5 text-sm font-medium text-[#F5F5F5]">
                    {PERSONAL_INFO.fullName}
                  </p>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#9299A3]">
                    Upload a professional photograph to display here. Saved locally in your browser.
                  </p>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Upload profile photograph"
              />
            </div>

            <div className="mt-3.5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#252B34] bg-[#151A21] px-4 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#3A4352] hover:bg-[#1B222C]"
              >
                <ImagePlus className="h-3.5 w-3.5 text-[#568BFF]" />
                <span>{profilePhoto ? 'Replace Photo' : 'Upload Photo'}</span>
              </button>
              {profilePhoto && (
                <button
                  type="button"
                  onClick={() => onUpdatePhoto('')}
                  aria-label="Remove uploaded photograph"
                  className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-lg border border-[#252B34] bg-[#151A21] text-[#9299A3] transition-colors hover:border-[#3A4352] hover:text-[#F5F5F5]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right: Bio & Info Cards */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-[13px] font-medium text-[#568BFF]">About</p>
              <h2
                className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
                style={{ textWrap: 'balance' }}
              >
                Beyond the Code.
              </h2>

              <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-[#C8CFD8]">
                <p>
                  I&apos;m {PERSONAL_INFO.fullName}, a Computer Science Engineering student at{' '}
                  {PERSONAL_INFO.universityShort}.
                </p>
                <p>
                  I&apos;m interested in software development, Java programming, backend
                  technologies, DevOps and Machine Learning.
                </p>
                <p>
                  I believe in learning by building. I enjoy experimenting with technologies,
                  developing practical projects and continuously improving my programming and
                  problem-solving skills.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {INFO_ITEMS.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-[#252B34] bg-[#151A21] px-4 py-3.5"
                  >
                    <p className="text-[11px] font-medium text-[#9299A3]">{item.label}</p>
                    <p className="mt-1 text-sm font-medium text-[#F5F5F5] tabular-nums">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#568BFF] px-5 text-sm font-semibold text-[#0B0D10] transition-colors hover:bg-[#6E9CFF]"
              >
                <FileText className="h-4 w-4" />
                <span>View Resume</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
