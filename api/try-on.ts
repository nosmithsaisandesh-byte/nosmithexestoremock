import 'dotenv/config';
import { handleTryOnRequest, type TryOnRequest } from '../server/tryOnHandler.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '25mb',
    },
  },
};

export default async function handler(
  req: { method?: string; body?: TryOnRequest },
  res: {
    status: (code: number) => { json: (body: unknown) => void };
    setHeader: (name: string, value: string) => void;
  }
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  const result = await handleTryOnRequest(req.body as TryOnRequest);
  return res.status(result.status).json(result.data);
}
