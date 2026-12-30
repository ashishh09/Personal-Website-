import { useState } from 'react';
import type { ProjectItem } from '../types/portfolio';
import { isValidImageDataOrUrl } from '../utils/url';
import { CheckSquare, MapPin, ShoppingBag, Sparkles } from 'lucide-react';

interface ProjectVisualProps {
  project: ProjectItem;
}

export function ProjectVisual({ project }: ProjectVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const hasValidImage =
    Boolean(project.screenshotUrl) &&
    isValidImageDataOrUrl(project.screenshotUrl) &&
    !imgFailed;

  if (hasValidImage) {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-xl border-b border-[#252B34] bg-[#0B0D10]">
        <img
          src={project.screenshotUrl}
          alt={project.title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Crisp bespoke dark product-wireframe previews (zero gibberish text, aligned with #0B0D10 / #151A21 / #568BFF)
  if (project.visualPreset === 'shopease') {
    return (
      <div className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-t-xl border-b border-[#252B34] bg-[#0B0D10] p-5">
        <div className="flex items-center justify-between border-b border-[#252B34]/80 pb-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#F5F5F5]">
            <ShoppingBag className="h-3.5 w-3.5 text-[#568BFF]" />
            <span>ShopEase</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#9299A3]">
            <span>Catalog</span>
            <span>Cart</span>
          </div>
        </div>
        <div className="mt-4 grid flex-1 grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="flex flex-col justify-between rounded-lg border border-[#252B34] bg-[#151A21] p-2.5"
            >
              <div className="h-14 w-full rounded bg-[#1D2430]" />
              <div className="mt-2.5 space-y-1.5">
                <div className="h-2 w-4/5 rounded bg-[#2A3342]" />
                <div
                  className={`h-2 w-1/2 rounded ${
                    i === 1 ? 'bg-[#568BFF]/70' : 'bg-[#252B34]'
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (project.visualPreset === 'helping-hands') {
    return (
      <div className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-t-xl border-b border-[#252B34] bg-[#0B0D10] p-5">
        <div className="flex items-center justify-between border-b border-[#252B34]/80 pb-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#F5F5F5]">
            <MapPin className="h-3.5 w-3.5 text-[#568BFF]" />
            <span>Helping Hands</span>
          </div>
          <span className="text-[11px] text-[#9299A3]">Local Tasks</span>
        </div>
        <div className="mt-4 grid flex-1 grid-cols-12 gap-3">
          <div className="relative col-span-7 overflow-hidden rounded-lg border border-[#252B34] bg-[#11151B]">
            <svg viewBox="0 0 220 120" className="h-full w-full" aria-hidden="true">
              <path
                d="M0 35 H220 M0 78 H220 M55 0 V120 M135 0 V120 M185 0 V120"
                stroke="#252B34"
                strokeWidth="1"
              />
              <path
                d="M55 78 L135 35 L185 78"
                stroke="#568BFF"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                fill="none"
              />
              <circle cx="55" cy="78" r="5" fill="#568BFF" />
              <circle cx="135" cy="35" r="5" fill="#568BFF" />
              <circle cx="185" cy="78" r="4" fill="#9299A3" />
            </svg>
          </div>
          <div className="col-span-5 flex flex-col gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex flex-1 flex-col justify-center rounded-lg border border-[#252B34] bg-[#151A21] px-3"
              >
                <div className="h-2 w-3/4 rounded bg-[#2F3949]" />
                <div className="mt-1.5 h-1.5 w-1/2 rounded bg-[#252B34]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (project.visualPreset === 'assignment-tracker') {
    return (
      <div className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-t-xl border-b border-[#252B34] bg-[#0B0D10] p-5">
        <div className="flex items-center justify-between border-b border-[#252B34]/80 pb-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#F5F5F5]">
            <CheckSquare className="h-3.5 w-3.5 text-[#568BFF]" />
            <span>Assignment Tracker</span>
          </div>
          <span className="text-[11px] text-[#9299A3]">Coursework</span>
        </div>
        <div className="mt-4 grid flex-1 grid-cols-3 gap-2.5">
          {['To Do', 'In Progress', 'Done'].map((col, ci) => (
            <div
              key={col}
              className="flex flex-col rounded-lg border border-[#252B34] bg-[#11151B] p-2.5"
            >
              <span className="text-[10px] font-medium text-[#9299A3]">{col}</span>
              <div className="mt-2.5 space-y-2">
                <div className="rounded border border-[#252B34] bg-[#151A21] p-2">
                  <div
                    className={`h-1.5 w-4/5 rounded ${
                      ci === 1 ? 'bg-[#568BFF]' : 'bg-[#2F3949]'
                    }`}
                  />
                  <div className="mt-1.5 h-1.5 w-1/2 rounded bg-[#252B34]" />
                </div>
                {ci < 2 && (
                  <div className="rounded border border-[#252B34] bg-[#151A21] p-2">
                    <div className="h-1.5 w-3/4 rounded bg-[#2F3949]" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex aspect-[16/10] w-full flex-col items-center justify-center rounded-t-xl border-b border-[#252B34] bg-[#0B0D10] p-6 text-center">
      <Sparkles className="h-6 w-6 text-[#568BFF]" />
      <p className="mt-3 text-sm font-medium text-[#F5F5F5]">{project.title}</p>
      <p className="mt-1 text-xs text-[#9299A3]">Upload a screenshot in Edit mode</p>
    </div>
  );
}
