# NatureLens

Take or upload a photo of an animal, plant or mushroom and find out what it is, where it lives and whether it is safe to approach.

## Features

- **Identify from a photo:** choose a file, drop it on the page or use the camera.
- **Useful answers:** names, key features, habitat, a safety note and how sure the AI is.
- **Stickers (optional):** turn a find into a cartoon sticker. Off by default, because Gemini image models need a paid plan. See `.env.example`.
- **History:** your last 20 finds, kept only in your browser. No account needed.

## How it works

1. The browser shrinks the photo to 1280 px, so phone photos upload quickly and lose their location data.
2. A Next.js route handler checks the file and sends it to Gemini. The API key stays on the server.
3. Gemini answers in a fixed JSON shape, which is validated with Zod before it reaches the page.

| Folder | Contents |
|---|---|
| `app/api/` | `identify` and `avatar` endpoints |
| `server/` | Gemini calls and error handling (server only) |
| `components/` | Interface |
| `lib/` | Species schema, photo resizing, browser history |
| `tests/` | Unit and API tests |

Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, Zod, the Google Gen AI SDK and Vitest.

## Run it locally

You need Node.js 20.9 or newer and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
npm install
cp .env.example .env.local   # then add your key
npm run dev
```

Open http://localhost:3000. Browsers only allow camera access on `localhost` or over HTTPS.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Tests use a fake Gemini client, so they need no key.

## Good to know

Results come from AI and can be wrong. Never eat or handle a plant, mushroom or animal based on them.
