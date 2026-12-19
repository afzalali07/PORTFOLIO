import { fetchLeetCodeActivity } from './_activityService';

interface ReqLike {
  query?: Record<string, string | string[] | undefined>;
}

interface ResLike {
  status: (code: number) => ResLike;
  setHeader: (name: string, value: string) => ResLike;
  json: (body: unknown) => void;
}

export default async function handler(req: ReqLike, res: ResLike): Promise<void> {
  try {
    const rawUser = req.query?.username;
    const username =
      typeof rawUser === 'string' && rawUser.trim() ? rawUser.trim() : 'AFZAL2007';

    const payload = await fetchLeetCodeActivity(username);
    res
      .status(200)
      .setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
      .json(payload);
  } catch (err) {
    res.status(502).json({
      error: 'Failed to load LeetCode activity',
      message: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
