import { fetchGithubActivity } from './_activityService';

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
      typeof rawUser === 'string' && rawUser.trim() ? rawUser.trim() : 'afzalali07';
    const token = (
      globalThis as { process?: { env?: Record<string, string | undefined> } }
    ).process?.env?.GITHUB_TOKEN;

    const payload = await fetchGithubActivity(username, token);
    res
      .status(200)
      .setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
      .json(payload);
  } catch (err) {
    res.status(502).json({
      error: 'Failed to load GitHub activity',
      message: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
