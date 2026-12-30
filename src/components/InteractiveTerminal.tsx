import { useEffect, useRef, useState } from 'react';
import { Terminal } from 'lucide-react';
import { PERSONAL_INFO, SKILL_GROUPS } from '../data/portfolioData';
import type { ExperienceItem, ProjectItem } from '../types/portfolio';

interface TerminalLine {
  id: number;
  type: 'command' | 'output' | 'error';
  text: string;
}

interface InteractiveTerminalProps {
  projects: ProjectItem[];
  experiences: ExperienceItem[];
}

const COMMANDS = [
  'help',
  'about',
  'skills',
  'projects',
  'education',
  'contact',
  'github',
  'clear',
] as const;

export function InteractiveTerminal({ projects, experiences }: InteractiveTerminalProps) {
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 1,
      type: 'output',
      text: 'Welcome to Ashish Bhoite’s interactive portfolio terminal.\nType "help" to list available commands.',
    },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(2);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const executeCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    setHistory((prev) => [raw.trim(), ...prev.slice(0, 29)]);
    setHistoryIndex(null);

    if (cmd === 'clear') {
      setLines([]);
      setInput('');
      return;
    }

    const push = (type: TerminalLine['type'], text: string) => {
      const id = nextId.current++;
      return { id, type, text };
    };

    let responseType: TerminalLine['type'] = 'output';
    let responseText = '';

    switch (cmd) {
      case 'help':
        responseText = `Available commands:\n${COMMANDS.map((c) => `  ${c}`).join('\n')}`;
        break;
      case 'about':
        responseText = [
          PERSONAL_INFO.fullName,
          PERSONAL_INFO.title,
          `Location: ${PERSONAL_INFO.location}`,
          '',
          `Currently pursuing ${PERSONAL_INFO.educationDegree} at ${PERSONAL_INFO.university}.`,
          `Experience entries: ${experiences.map((e) => `${e.role} at ${e.company}`).join('; ')}.`,
        ].join('\n');
        break;
      case 'skills':
        responseText = SKILL_GROUPS.map(
          (group) => `${group.title}: ${group.items.join(', ')}`
        ).join('\n');
        break;
      case 'projects':
        responseText =
          projects.length > 0
            ? projects
                .map(
                  (p, i) =>
                    `${i + 1}. ${p.title} — ${p.description || 'No description added'}${
                      p.techStack.length > 0 ? ` [${p.techStack.join(', ')}]` : ''
                    }`
                )
                .join('\n')
            : 'No projects currently listed.';
        break;
      case 'education':
        responseText = [
          'B.Tech — Computer Science Engineering (Cyber Security)',
          PERSONAL_INFO.university,
          `Expected Graduation: ${PERSONAL_INFO.expectedGraduation}`,
        ].join('\n');
        break;
      case 'contact':
        responseText = [
          `Email:    ${PERSONAL_INFO.email}`,
          `Phone:    ${PERSONAL_INFO.phone}`,
          `LinkedIn: ${PERSONAL_INFO.linkedin}`,
          `GitHub:   ${PERSONAL_INFO.github}`,
          `Instagram: ${PERSONAL_INFO.instagram}`,
        ].join('\n');
        break;
      case 'github':
        responseText = [
          `Profile: ${PERSONAL_INFO.github}`,
          `Username: ${PERSONAL_INFO.githubUsername}`,
          'Scroll up to the GitHub section for live public repositories.',
        ].join('\n');
        break;
      default:
        responseType = 'error';
        responseText = `Command not found: "${cmd}". Type "help" for available commands.`;
    }

    setLines((prev) => [
      ...prev,
      push('command', raw.trim()),
      push(responseType, responseText),
    ]);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executeCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = historyIndex === null ? 0 : Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === null) return;
      if (historyIndex === 0) {
        setHistoryIndex(null);
        setInput('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  return (
    <section
      id="terminal"
      className="border-b border-[#252B34]/70 bg-[#0B0D10] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4">
            <p className="text-[13px] font-medium text-[#568BFF]">Interactive CLI</p>
            <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.25rem)] font-semibold tracking-[-0.025em] text-[#F5F5F5]">
              Developer Terminal
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#9299A3]">
              Explore my background, technical skills, projects, education, and contact links
              directly from the command line.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => {
                    executeCommand(cmd);
                    inputRef.current?.focus();
                  }}
                  className="min-h-[34px] rounded-md border border-[#252B34] bg-[#151A21] px-3 font-mono text-xs text-[#D0D5DD] transition-colors hover:border-[#568BFF] hover:text-[#F5F5F5]"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            <div
              onClick={() => inputRef.current?.focus()}
              className="overflow-hidden rounded-xl border border-[#252B34] bg-[#11151B]"
            >
              {/* Titlebar */}
              <div className="flex items-center justify-between border-b border-[#252B34] bg-[#151A21] px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#D0D5DD]">
                  <Terminal className="h-3.5 w-3.5 text-[#568BFF]" />
                  <span className="font-mono">ashish@portfolio: ~</span>
                </div>
                <span className="font-mono text-[11px] text-[#9299A3]">bash</span>
              </div>

              {/* Output Log */}
              <div
                ref={scrollRef}
                className="h-[300px] overflow-y-auto p-5 font-mono text-[13px] leading-relaxed"
                role="log"
                aria-live="polite"
              >
                {lines.map((line) => (
                  <div key={line.id} className="mb-3 last:mb-0">
                    {line.type === 'command' ? (
                      <div className="flex flex-wrap gap-x-2">
                        <span className="text-[#568BFF]">ashish@portfolio:~$</span>
                        <span className="text-[#F5F5F5]">{line.text}</span>
                      </div>
                    ) : (
                      <pre
                        className={`whitespace-pre-wrap break-words font-mono ${
                          line.type === 'error' ? 'text-[#E09B9B]' : 'text-[#C8CFD8]'
                        }`}
                      >
                        {line.text}
                      </pre>
                    )}
                  </div>
                ))}
              </div>

              {/* Prompt Input */}
              <div className="flex items-center gap-2 border-t border-[#252B34] bg-[#0B0D10] px-5 py-3.5 font-mono text-[13px]">
                <label htmlFor="portfolio-terminal-input" className="shrink-0 text-[#568BFF]">
                  ashish@portfolio:~$
                </label>
                <input
                  ref={inputRef}
                  id="portfolio-terminal-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Type help..."
                  className="w-full bg-transparent text-[#F5F5F5] placeholder:text-[#4E5766] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
