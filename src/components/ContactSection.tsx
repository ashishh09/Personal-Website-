import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export function ContactSection() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [submitting, setSubmitting] = useState(false);
  const [emailConfigured, setEmailConfigured] = useState<boolean | null>(null);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    kind: 'success' | 'error' | 'unconfigured';
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/contact/status')
      .then((res) => res.json())
      .then((json: { configured?: boolean }) => {
        if (active) setEmailConfigured(Boolean(json.configured));
      })
      .catch(() => {
        if (active) setEmailConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const validate = (): boolean => {
    const next: Partial<FormState> = {};
    if (form.name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.subject.trim().length < 2) {
      next.subject = 'Please add a subject line.';
    }
    if (form.message.trim().length < 10) {
      next.message = 'Please write at least 10 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(form.subject.trim() || 'Portfolio Inquiry');
    const body = encodeURIComponent(
      `Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\n\n${form.message.trim()}`
    );
    return `mailto:${PERSONAL_INFO.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        configured?: boolean;
        error?: string;
      };

      if (res.ok && json.ok) {
        setSubmitStatus({
          kind: 'success',
          message: 'Your message has been delivered successfully. I will get back to you soon.',
        });
        setForm(INITIAL_FORM);
        setErrors({});
      } else if (res.status === 503 && json.configured === false) {
        setEmailConfigured(false);
        setSubmitStatus({
          kind: 'unconfigured',
          message:
            json.error ||
            'Direct server email delivery is not configured yet. No email was sent. You can open your email client below with your message pre-filled.',
        });
        setShowSetupGuide(true);
      } else {
        setSubmitStatus({
          kind: 'error',
          message: json.error || 'Could not send your message. Please try again.',
        });
      }
    } catch {
      setSubmitStatus({
        kind: 'error',
        message: 'Network error while reaching the server. Please use the direct email link instead.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const contactLinks = [
    {
      label: 'Email',
      value: PERSONAL_INFO.email,
      href: `mailto:${PERSONAL_INFO.email}`,
      icon: Mail,
      external: false,
    },
    {
      label: 'Phone',
      value: PERSONAL_INFO.phone,
      href: PERSONAL_INFO.phoneHref,
      icon: Phone,
      external: false,
    },
    {
      label: 'LinkedIn',
      value: 'linkedin.com/in/ashish-bhoite-7228683a3',
      href: PERSONAL_INFO.linkedin,
      icon: Linkedin,
      external: true,
    },
    {
      label: 'GitHub',
      value: `github.com/${PERSONAL_INFO.githubUsername}`,
      href: PERSONAL_INFO.github,
      icon: Github,
      external: true,
    },
    {
      label: 'Instagram',
      value: 'instagram.com/ashishhbhoite',
      href: PERSONAL_INFO.instagram,
      icon: Instagram,
      external: true,
    },
  ];

  return (
    <section id="contact" className="bg-[#11151B] py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div>
          <p className="text-[13px] font-medium text-[#568BFF]">Contact</p>
          <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] text-[#F5F5F5]">
            Let&apos;s Build Something Together.
          </h2>
          <p className="mt-2 text-[15px] text-[#9299A3]">
            Have an opportunity, project or idea? Feel free to reach out.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Contact Details */}
          <div className="space-y-3 lg:col-span-5">
            {contactLinks.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className="flex items-center gap-4 rounded-xl border border-[#252B34] bg-[#151A21] p-4 transition-colors hover:border-[#3A4352]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#252B34] bg-[#0B0D10] text-[#568BFF]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#9299A3]">{item.label}</p>
                    <p className="mt-0.5 truncate text-sm font-medium text-[#F5F5F5] tabular-nums">
                      {item.value}
                    </p>
                  </div>
                </a>
              );
            })}

            {/* Optional Email Delivery Setup Guide */}
            <div className="rounded-xl border border-[#252B34] bg-[#0B0D10]">
              <button
                type="button"
                onClick={() => setShowSetupGuide((prev) => !prev)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium text-[#9299A3] hover:text-[#F5F5F5]"
              >
                <span>
                  Email service setup{' '}
                  {emailConfigured === true ? '(configured)' : '(optional instructions)'}
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${showSetupGuide ? 'rotate-180' : ''}`}
                />
              </button>
              {showSetupGuide && (
                <div className="border-t border-[#252B34] px-4 py-3.5 text-xs leading-relaxed text-[#9299A3]">
                  <p>
                    The form submits to <code className="font-mono text-[#D0D5DD]">POST /api/contact</code>{' '}
                    using Resend. To enable direct server-side delivery, set these environment
                    variables:
                  </p>
                  <pre className="mt-2.5 overflow-x-auto rounded-lg border border-[#252B34] bg-[#11151B] p-3 font-mono text-[11px] text-[#C8CFD8]">
                    {`RESEND_API_KEY="re_your_api_key"
CONTACT_TO_EMAIL="ashishbhoite7@gmail.com"
CONTACT_FROM_EMAIL="Portfolio <onboarding@resend.dev>"`}
                  </pre>
                  <p className="mt-2.5">
                    Alternatively, you can connect EmailJS in your own deployment using your
                    Service ID, Template ID, and Public Key.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={(e) => void handleSubmit(e)}
              noValidate
              className="rounded-xl border border-[#252B34] bg-[#151A21] p-6 sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-[#D0D5DD]">Full Name *</span>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      if (errors.name) setErrors({ ...errors, name: undefined });
                    }}
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
                  />
                  {errors.name && (
                    <span className="mt-1.5 block text-xs text-[#E09B9B]">{errors.name}</span>
                  )}
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#D0D5DD]">Email Address *</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      if (errors.email) setErrors({ ...errors, email: undefined });
                    }}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
                  />
                  {errors.email && (
                    <span className="mt-1.5 block text-xs text-[#E09B9B]">{errors.email}</span>
                  )}
                </label>
              </div>

              <label className="mt-5 block">
                <span className="text-xs font-medium text-[#D0D5DD]">Subject *</span>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => {
                    setForm({ ...form, subject: e.target.value });
                    if (errors.subject) setErrors({ ...errors, subject: undefined });
                  }}
                  placeholder="Internship opportunity, collaboration, or inquiry"
                  className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
                />
                {errors.subject && (
                  <span className="mt-1.5 block text-xs text-[#E09B9B]">{errors.subject}</span>
                )}
              </label>

              <label className="mt-5 block">
                <span className="text-xs font-medium text-[#D0D5DD]">Message *</span>
                <textarea
                  rows={5}
                  value={form.message}
                  onChange={(e) => {
                    setForm({ ...form, message: e.target.value });
                    if (errors.message) setErrors({ ...errors, message: undefined });
                  }}
                  placeholder="Write your message here..."
                  className="mt-1.5 w-full rounded-lg border border-[#252B34] bg-[#0B0D10] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#5B6370] focus:border-[#568BFF] focus:outline-none"
                />
                {errors.message && (
                  <span className="mt-1.5 block text-xs text-[#E09B9B]">{errors.message}</span>
                )}
              </label>

              {submitStatus && (
                <div
                  role="status"
                  className={`mt-5 rounded-lg border p-4 text-xs leading-relaxed ${
                    submitStatus.kind === 'success'
                      ? 'border-[#33664E] bg-[#102018] text-[#B8E5CC]'
                      : 'border-[#5E3A3A] bg-[#1C1214] text-[#ECC4C4]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {submitStatus.kind === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <div className="space-y-2.5">
                      <p>{submitStatus.message}</p>
                      {submitStatus.kind === 'unconfigured' && (
                        <a
                          href={buildMailtoHref()}
                          className="inline-flex min-h-[36px] items-center gap-2 rounded-lg bg-[#568BFF] px-3.5 text-xs font-semibold text-[#0B0D10] hover:bg-[#6E9CFF]"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Open in Email Client</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#568BFF] px-6 text-sm font-semibold text-[#0B0D10] transition-colors hover:bg-[#6E9CFF] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>

                <a
                  href={`mailto:${PERSONAL_INFO.email}`}
                  className="text-xs font-medium text-[#9299A3] transition-colors hover:text-[#F5F5F5]"
                >
                  Or email {PERSONAL_INFO.email} directly
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
