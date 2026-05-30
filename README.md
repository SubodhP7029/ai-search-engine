# AI Search Engine

Angular + OpenAI search application for end users. The Angular app sends search requests to a Node/Express backend, and the backend calls OpenAI's Responses API with the hosted `web_search` tool.

The API key is never exposed to the browser.

## Why This Architecture

- Angular handles search UX, filters, loading states, and clickable citations.
- Node/Express protects `OPENAI_API_KEY` and calls OpenAI from the server.
- OpenAI Responses API powers generated answers.
- OpenAI `web_search` tool fetches current web context and citations.

Official OpenAI docs used:

- Text generation recommends the Responses API for new text-generation projects: https://platform.openai.com/docs/guides/text?api-mode=responses
- Responses API supports built-in tools like web search: https://platform.openai.com/docs/api-reference/responses/object?lang=node.js
- Web search guide explains citations, sources, domain filtering, and user location: https://platform.openai.com/docs/guides/tools-web-search?api-mode=responses
- Latest model guide currently recommends GPT-5.2 for broad, complex API work: https://platform.openai.com/docs/guides/latest-model

## Project Structure

```text
ai-search-engine/
  backend/
    server.js
    package.json
    .env.example
  frontend/
    angular.json
    package.json
    src/
      app/
        app.component.*
        models/search.models.ts
        services/search.service.ts
  start.bat
  start.sh
```

## Setup

Copy the backend environment file:

```bash
cp backend/.env.example backend/.env
```

Set your key:

```env
OPENAI_API_KEY=your_real_openai_key
OPENAI_MODEL=gpt-5.2
PORT=3000
ALLOWED_ORIGIN=http://localhost:4200
```

## Run on Windows

From the `ai-search-engine` folder:

```bat
start.bat
```

If PowerShell blocks npm scripts, run the commands from Command Prompt.

## Run Manually

Install backend:

```bash
cd backend
npm install
npm run dev
```

Install frontend in a second terminal:

```bash
cd frontend
npm install --legacy-peer-deps
npm start
```

Open:

```text
http://localhost:4200
```

Backend health:

```text
http://localhost:3000/api/health
```

## Search Features

- Quick and deep modes.
- Optional domain allow-list, for example `openai.com, angular.dev`.
- Optional approximate user location fields.
- Clickable citations surfaced from OpenAI web search annotations.
- Sources consulted list when returned by the API.

## Notes

- Keep `backend/.env` out of Git.
- Do not call OpenAI directly from Angular, because that exposes your API key.
- End users should see clickable citations whenever live web search informs the answer.
