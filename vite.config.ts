import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { fetchGithubActivity, fetchLeetCodeActivity } from './api/_activityService';

function localActivityApiPlugin(): Plugin {
  const attachMiddleware = (middlewares: {
    use: (
      fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void
    ) => void;
  }) => {
    middlewares.use(async (req, res, next) => {
      const url = req.url || '';
      if (!url.startsWith('/api/github-activity') && !url.startsWith('/api/leetcode-activity')) {
        next();
        return;
      }

      try {
        const parsed = new URL(url, 'http://localhost');
        if (parsed.pathname === '/api/github-activity') {
          const username = parsed.searchParams.get('username') || 'afzalali07';
          const data = await fetchGithubActivity(username, process.env.GITHUB_TOKEN);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
          return;
        }
        if (parsed.pathname === '/api/leetcode-activity') {
          const username = parsed.searchParams.get('username') || 'AFZAL2007';
          const data = await fetchLeetCodeActivity(username);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
          return;
        }
      } catch (err) {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            error: 'Failed to fetch live activity',
            message: err instanceof Error ? err.message : 'Unknown error',
          })
        );
        return;
      }
      next();
    });
  };

  return {
    name: 'local-activity-api',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), localActivityApiPlugin()],
});
