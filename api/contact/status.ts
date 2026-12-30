interface VercelRequestLike {
  method?: string;
}

interface VercelResponseLike {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelResponseLike;
  json: (body: unknown) => void;
}

export default function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const configured = Boolean(
    process.env.RESEND_API_KEY &&
      process.env.RESEND_API_KEY !== 're_your_api_key' &&
      process.env.CONTACT_TO_EMAIL
  );

  res.status(200).json({
    configured,
    provider: configured ? 'Resend' : null,
  });
}
