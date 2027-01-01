# BADBOY-XMD

Node.js WhatsApp bot with a pairing API and modular commands.

## Requirements

- Node.js 20 or newer
- A host that supports a long-running Node.js process and persistent storage

## Install

```bash
npm install
cp .env.example .env
npm start
```

Configure the values in `.env` privately. Set `WEBSITE_ORIGIN` to the exact HTTPS origin of the pairing website, such as `https://your-site.vercel.app`. Keep `.env` and `sessions/` private; they are excluded by `.gitignore`.

## Commands currently included

- `.menu` — list commands
- `.ping` — test the bot response
- `.alive` — show bot uptime
- `.help` — show help
- `.owner` — administrator support information
- `.time` — Tanzania local time
- `.date` — Tanzania local date
- `.repo` — project repository

## Pairing API

- `GET /health` — backend and WhatsApp connection status
- `POST /api/pair` — request a pairing code using JSON: `{"number":"2557XXXXXXXX"}`

Pair only an account you own or are authorized to manage. A pairing code can link an account to a device, so do not share it with anyone. Session credentials stay on the bot server and must never be posted publicly.

## Pairing website

The static website is the root `index.html` and can be hosted separately (for example, on Vercel). When the bot backend is deployed on a different domain, set the website's `window.BBX_API_URL` to the backend's HTTPS base URL before the page's main script, for example:

```html
<script>window.BBX_API_URL = "https://your-bot-backend.example";</script>
```

The website calls `/health` and `/api/pair` on that backend. Configure `WEBSITE_ORIGIN` on the bot host to the website's exact origin.

## Important

Baileys is an unofficial WhatsApp Web client library. Hosting providers may sleep or stop free services, and the bot needs persistent storage for the `sessions/` folder. Confirm your host supports a continuously running process and WebSocket connections. Deployment and live pairing have not been verified yet.
