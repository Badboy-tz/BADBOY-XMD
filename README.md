# BADBOY-XMD

Fresh modular Node.js WhatsApp bot with an HTTP pairing API.

## Install
Requires Node.js 20+ and a host with persistent storage.
```bash
npm install
cp .env.example .env
npm start
```

Configure `.env` privately. Set `OWNER_NUMBER`, `WEBSITE_ORIGIN`, and a persistent `SESSION_DIR`. Never commit the `.env` file or `sessions/` directory.

## Commands
- `.menu`
- `.ping`
- `.alive`
- `.help`
- `.owner`
- `.sticker` (currently displays setup guidance)

Add new command modules as `commands/<command>.js`.

## Pairing API
- `GET /health`
- `POST /api/pair` with JSON body `{"number":"2557XXXXXXXX"}`

The pairing page must call the API over HTTPS. Pair only an account you own or are authorized to manage. A pairing code can link an account to a device; never share it. Session credentials remain on the bot server and must never be published.

## Website
The original BADWORKS MD pairing page needs to be placed at `website/index.html`. Its `PAIR_API_URL` should be `/api/pair` if served from the same origin, or your HTTPS backend URL if hosted separately. Configure `WEBSITE_ORIGIN` to the exact website origin.

## Deployment
Use Node.js 20+ and persistent disk storage for `SESSION_DIR`. The provided Dockerfile and Render blueprint are starting points. Confirm that your host supports long-running WebSocket connections and persistent storage.

Baileys is an unofficial WhatsApp Web client library. Use responsibly and review WhatsApp's terms and the library's current documentation.