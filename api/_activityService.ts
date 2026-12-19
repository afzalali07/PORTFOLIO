export interface ActivityDay {
  date: string;
  count: number;
  level: number;
}

export interface GithubActivityPayload {
  username: string;
  totalContributions: number;
  activeDays: number;
  publicRepos: number | null;
  dateRangeLabel: string;
  days: ActivityDay[];
  source: 'live-graphql' | 'live-public';
  fetchedAt: string;
}

export interface LeetCodeActivityPayload {
  username: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  totalSubmissions: number;
  activeDays: number;
  streak: number;
  dateRangeLabel: string;
  days: { date: string; count: number }[];
  source: 'live-graphql';
  fetchedAt: string;
}

function formatDateRange(dates: string[]): string {
  if (dates.length === 0) return 'Last 12 months';
  const fmt = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const first = new Date(`${dates[0]}T00:00:00Z`);
  const last = new Date(`${dates[dates.length - 1]}T00:00:00Z`);
  return `${fmt.format(first)} – ${fmt.format(last)}`;
}

export async function fetchGithubActivity(
  username = 'afzalali07',
  token?: string
): Promise<GithubActivityPayload> {
  let publicRepos: number | null = null;

  try {
    const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'afzal-portfolio-api',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (userRes.ok) {
      const userJson = (await userRes.json()) as { public_repos?: number };
      if (typeof userJson.public_repos === 'number') {
        publicRepos = userJson.public_repos;
      }
    }
  } catch {
    // Non-fatal; continue to calendar fetch
  }

  // Optional authenticated GraphQL path (includes private contributions if GITHUB_TOKEN is configured on Vercel)
  if (token) {
    const gqlRes = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'afzal-portfolio-api',
      },
      body: JSON.stringify({
        query: `query($login: String!) {
          user(login: $login) {
            contributionsCollection {
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    date
                    contributionCount
                    contributionLevel
                  }
                }
              }
            }
          }
        }`,
        variables: { login: username },
      }),
    });

    if (gqlRes.ok) {
      const gqlData = (await gqlRes.json()) as {
        data?: {
          user?: {
            contributionsCollection?: {
              contributionCalendar?: {
                totalContributions: number;
                weeks: {
                  contributionDays: {
                    date: string;
                    contributionCount: number;
                    contributionLevel: string;
                  }[];
                }[];
              };
            };
          };
        };
      };
      const cal = gqlData?.data?.user?.contributionsCollection?.contributionCalendar;
      if (cal) {
        const levelMap: Record<string, number> = {
          NONE: 0,
          FIRST_QUARTILE: 1,
          SECOND_QUARTILE: 2,
          THIRD_QUARTILE: 3,
          FOURTH_QUARTILE: 4,
        };
        const days: ActivityDay[] = cal.weeks
          .flatMap((w) => w.contributionDays)
          .map((d) => ({
            date: d.date,
            count: d.contributionCount,
            level: levelMap[d.contributionLevel] ?? 0,
          }))
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(-364);

        return {
          username,
          totalContributions: cal.totalContributions,
          activeDays: days.filter((d) => d.count > 0).length,
          publicRepos,
          dateRangeLabel: formatDateRange(days.map((d) => d.date)),
          days,
          source: 'live-graphql',
          fetchedAt: new Date().toISOString(),
        };
      }
    }
  }

  // Zero-auth public contributions calendar endpoint
  const htmlRes = await fetch(
    `https://github.com/users/${encodeURIComponent(username)}/contributions`,
    {
      headers: {
        'User-Agent': 'afzal-portfolio-api',
        Accept: 'text/html',
      },
    }
  );

  if (!htmlRes.ok) {
    throw new Error(`GitHub contributions request failed with status ${htmlRes.status}`);
  }

  const html = await htmlRes.text();

  // Extract total from heading: e.g., "178 contributions in the last year"
  const headingMatch = html.match(/<h2[^>]*>[\s\S]*?([\d,]+)\s+contributions?\s+in/i);
  const parsedHeadingTotal = headingMatch
    ? Number(headingMatch[1].replace(/,/g, ''))
    : null;

  // Map tooltip counts by cell id: <tool-tip ... for="contribution-day-component-0-36">2 contributions on ...</tool-tip>
  const tipCounts = new Map<string, number>();
  const tipRegex = /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g;
  let tipMatch: RegExpExecArray | null;
  while ((tipMatch = tipRegex.exec(html)) !== null) {
    const cellId = tipMatch[1];
    const text = tipMatch[2].trim();
    const numMatch = text.match(/^(\d+)\s+contribution/i);
    tipCounts.set(cellId, numMatch ? Number(numMatch[1]) : 0);
  }

  // Parse all <td ... class="ContributionCalendar-day"> regardless of attribute order
  const days: ActivityDay[] = [];
  const tdRegex = /<td\b[^>]*ContributionCalendar-day[^>]*>/g;
  let tdMatch: RegExpExecArray | null;
  while ((tdMatch = tdRegex.exec(html)) !== null) {
    const tag = tdMatch[0];
    const dateMatch = tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/);
    const levelMatch = tag.match(/\bdata-level="(\d)"/);
    const idMatch = tag.match(/\bid="([^"]+)"/);
    if (!dateMatch) continue;

    const date = dateMatch[1];
    const level = levelMatch ? Number(levelMatch[1]) : 0;
    const id = idMatch ? idMatch[1] : '';
    const count = id && tipCounts.has(id) ? (tipCounts.get(id) ?? 0) : level;
    days.push({ date, count, level });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  const last364 = days.slice(-364);
  const summed = last364.reduce((acc, d) => acc + d.count, 0);

  return {
    username,
    totalContributions: parsedHeadingTotal ?? summed,
    activeDays: last364.filter((d) => d.count > 0).length,
    publicRepos,
    dateRangeLabel: formatDateRange(last364.map((d) => d.date)),
    days: last364,
    source: 'live-public',
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchLeetCodeActivity(
  username = 'AFZAL2007'
): Promise<LeetCodeActivityPayload> {
  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: 'https://leetcode.com',
      'User-Agent': 'afzal-portfolio-api',
    },
    body: JSON.stringify({
      query: `query userProfile($username: String!) {
        matchedUser(username: $username) {
          submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
              submissions
            }
          }
          userCalendar {
            streak
            totalActiveDays
            submissionCalendar
          }
        }
      }`,
      variables: { username },
    }),
  });

  if (!res.ok) {
    throw new Error(`LeetCode GraphQL failed with status ${res.status}`);
  }

  const json = (await res.json()) as {
    data?: {
      matchedUser?: {
        submitStatsGlobal?: {
          acSubmissionNum: { difficulty: string; count: number; submissions: number }[];
        };
        userCalendar?: {
          streak: number;
          totalActiveDays: number;
          submissionCalendar: string;
        };
      };
    };
  };

  const user = json?.data?.matchedUser;
  if (!user) {
    throw new Error(`LeetCode user "${username}" not found`);
  }

  const ac = user.submitStatsGlobal?.acSubmissionNum ?? [];
  const getCount = (diff: string) =>
    ac.find((x) => x.difficulty === diff)?.count ?? 0;

  const calRaw = JSON.parse(user.userCalendar?.submissionCalendar || '{}') as Record<
    string,
    number
  >;

  const dailyMap = new Map<string, number>();
  for (const [tsStr, count] of Object.entries(calRaw)) {
    const ts = Number(tsStr);
    if (!Number.isFinite(ts)) continue;
    const date = new Date(ts * 1000).toISOString().slice(0, 10);
    dailyMap.set(date, (dailyMap.get(date) ?? 0) + Number(count || 0));
  }

  // Build exact trailing 364-day window aligned cleanly to today (UTC)
  const days: { date: string; count: number }[] = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (let offset = 363; offset >= 0; offset--) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - offset);
    const iso = d.toISOString().slice(0, 10);
    days.push({ date: iso, count: dailyMap.get(iso) ?? 0 });
  }

  const calendarTotal = days.reduce((acc, d) => acc + d.count, 0);

  return {
    username,
    totalSolved: getCount('All'),
    easySolved: getCount('Easy'),
    mediumSolved: getCount('Medium'),
    hardSolved: getCount('Hard'),
    totalSubmissions: calendarTotal,
    activeDays: user.userCalendar?.totalActiveDays ?? days.filter((d) => d.count > 0).length,
    streak: user.userCalendar?.streak ?? 0,
    dateRangeLabel: formatDateRange(days.map((d) => d.date)),
    days,
    source: 'live-graphql',
    fetchedAt: new Date().toISOString(),
  };
}
