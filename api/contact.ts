interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelResponseLike;
  json: (body: unknown) => void;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  let parsedBody: Record<string, unknown> = {};
  if (typeof req.body === 'string') {
    try {
      parsedBody = JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
  } else if (req.body && typeof req.body === 'object') {
    parsedBody = req.body as Record<string, unknown>;
  }

  const cleanName = typeof parsedBody.name === 'string' ? parsedBody.name.trim() : '';
  const cleanEmail = typeof parsedBody.email === 'string' ? parsedBody.email.trim() : '';
  const cleanSubject = typeof parsedBody.subject === 'string' ? parsedBody.subject.trim() : '';
  const cleanMessage = typeof parsedBody.message === 'string' ? parsedBody.message.trim() : '';

  if (!cleanName || cleanName.length < 2 || cleanName.length > 120) {
    res.status(400).json({ error: 'Please enter a valid full name (2–120 characters).' });
    return;
  }
  if (!cleanEmail || !isValidEmail(cleanEmail) || cleanEmail.length > 200) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (!cleanSubject || cleanSubject.length < 2 || cleanSubject.length > 200) {
    res.status(400).json({ error: 'Please enter a subject (2–200 characters).' });
    return;
  }
  if (!cleanMessage || cleanMessage.length < 10 || cleanMessage.length > 4000) {
    res.status(400).json({ error: 'Please enter a message (10–4000 characters).' });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL || 'ashishbhoite7@gmail.com';
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>';

  if (!apiKey || apiKey === 're_your_api_key') {
    res.status(503).json({
      configured: false,
      error:
        'Direct email delivery is not configured on this server yet. Please send your message using your email client below, or configure RESEND_API_KEY in Vercel Environment Variables.',
    });
    return;
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: cleanEmail,
        subject: `[Portfolio] ${cleanSubject}`,
        text: `Name: ${cleanName}\nEmail: ${cleanEmail}\nSubject: ${cleanSubject}\n\nMessage:\n${cleanMessage}`,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Resend API error:', response.status, errorText);
      res.status(502).json({
        configured: true,
        error: 'Email service rejected the request. Please verify your Resend domain and API key.',
      });
      return;
    }

    const data = (await response.json()) as { id?: string };
    res.status(200).json({ ok: true, id: data.id ?? null });
  } catch (err) {
    console.error('Contact send failed:', err);
    res.status(502).json({
      configured: true,
      error: 'Unable to reach the email delivery service right now. Please try again later.',
    });
  }
}
