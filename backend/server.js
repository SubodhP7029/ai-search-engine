import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import OpenAI from 'openai';

const app = express();
const port = Number(process.env.PORT || 3000);
const model = process.env.OPENAI_MODEL || 'gpt-5.2';
const allowedOrigin = process.env.ALLOWED_ORIGIN || 'http://localhost:4200';
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(helmet());
app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: '32kb' }));

function sanitizeDomains(domains = []) {
  return domains
    .map((domain) => String(domain).trim().toLowerCase())
    .filter(Boolean)
    .map((domain) => domain.replace(/^https?:\/\//, '').replace(/\/.*$/, ''))
    .filter((domain) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain))
    .slice(0, 20);
}

function extractText(response) {
  if (response.output_text) return response.output_text;
  const message = response.output?.find((item) => item.type === 'message');
  return message?.content?.map((content) => content.text || '').join('\n') || '';
}

function extractCitations(response) {
  const citations = [];
  for (const item of response.output || []) {
    if (item.type !== 'message') continue;
    for (const content of item.content || []) {
      for (const annotation of content.annotations || []) {
        if (annotation.type === 'url_citation') {
          citations.push({
            title: annotation.title || annotation.url,
            url: annotation.url,
            startIndex: annotation.start_index,
            endIndex: annotation.end_index
          });
        }
      }
    }
  }
  return citations;
}

function extractSources(response) {
  const seen = new Set();
  const sources = [];
  for (const item of response.output || []) {
    if (item.type !== 'web_search_call') continue;
    const actionSources = item.action?.sources || [];
    for (const source of actionSources) {
      const url = source.url || source.uri;
      if (!url || seen.has(url)) continue;
      seen.add(url);
      sources.push({
        title: source.title || url,
        url
      });
    }
  }
  return sources;
}

function buildPrompt(query, mode) {
  const format = mode === 'quick'
    ? 'Return a concise answer first, then 4-6 bullet results.'
    : 'Return a clear answer, key findings, tradeoffs, and a short conclusion.';

  return `${format}
For each important factual claim, rely on web results when available.
Query: ${query}`;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    model,
    searchTool: 'web_search'
  });
});

app.post('/api/search', async (req, res) => {
  const startedAt = Date.now();
  const query = String(req.body?.query || '').trim();
  const mode = req.body?.mode === 'deep' ? 'deep' : 'quick';
  const allowedDomains = sanitizeDomains(req.body?.allowedDomains || []);
  const location = req.body?.location || {};

  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.includes('your_')) {
    return res.status(500).json({
      error: 'OPENAI_API_KEY is missing. Add it to backend/.env before searching.'
    });
  }

  if (query.length < 3) {
    return res.status(400).json({ error: 'Search query must be at least 3 characters.' });
  }

  const webSearchTool = {
    type: 'web_search',
    external_web_access: true
  };

  if (allowedDomains.length) {
    webSearchTool.filters = { allowed_domains: allowedDomains };
  }

  if (location.country || location.city || location.region || location.timezone) {
    webSearchTool.user_location = {
      type: 'approximate',
      country: location.country || undefined,
      city: location.city || undefined,
      region: location.region || undefined,
      timezone: location.timezone || undefined
    };
  }

  try {
    const response = await openai.responses.create({
      model,
      reasoning: { effort: mode === 'deep' ? 'low' : 'none' },
      tools: [webSearchTool],
      tool_choice: 'auto',
      include: ['web_search_call.action.sources'],
      instructions: [
        'You are an AI search assistant for end users.',
        'Answer with useful, current, neutral search results.',
        'Never invent sources. Prefer direct, clickable citations.',
        'If results are uncertain or sparse, say so clearly.'
      ].join(' '),
      input: buildPrompt(query, mode)
    });

    const answer = extractText(response);
    const citations = extractCitations(response);
    const sources = extractSources(response);

    res.json({
      query,
      answer,
      citations,
      sources,
      model,
      mode,
      elapsedMs: Date.now() - startedAt
    });
  } catch (error) {
    const status = error.status || 500;
    res.status(status).json({
      error: error.message || 'Search failed.',
      status
    });
  }
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.listen(port, () => {
  console.log(`AI search backend running on http://localhost:${port}`);
});
