<div align="center">

# 🔴 BADBOY-XMD

### WhatsApp Multi-Device Bot • Pairing API • Modular Commands

<p align="center"><img src="./1000468463-fixed.jpg" alt="BADBOY-XMD red lightning artwork" width="100%"></p>

<p>
  <a href="https://github.com/Badboy-tz/BADBOY-XMD"><img src="https://img.shields.io/badge/PROJECT-BADBOY--XMD-e50920?style=for-the-badge&logo=github" alt="BADBOY-XMD"></a>
  <img src="https://img.shields.io/badge/NODE.JS-20%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 20+">
  <img src="https://img.shields.io/badge/WHATSAPP-MULTI--DEVICE-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp Multi-Device">
  <img src="https://img.shields.io/badge/LICENSE-SEE%20REPOSITORY-555?style=for-the-badge" alt="License">
</p>

**ONE BOT. ENDLESS POSSIBILITIES.**

[Repository](https://github.com/Badboy-tz/BADBOY-XMD) · [Issues](https://github.com/Badboy-tz/BADBOY-XMD/issues) · [Commands](#-commands) · [Setup](#-installation)

</div>

---

## ✨ About BADBOY-XMD

**BADBOY-XMD** is a Node.js WhatsApp automation project built around the Baileys library. It includes a modular command system, an HTTP pairing API, and a separate web interface that can be hosted independently.

The project is designed to be extended: commands live in the `commands/` folder, while the main server and WhatsApp connection are managed by `index.js`.

> This repository is under active development. Features listed below reflect the files currently included in this repository, not a promise that every planned feature is already available.

## 🚀 Project highlights

| Feature | Description |
| --- | --- |
| Multi-device connection | Connect through the WhatsApp linked-device pairing flow. |
| Pairing API | HTTP endpoint for requesting a pairing code. |
| Web pairing page | Responsive `index.html` interface for the pairing API. |
| Modular commands | Add commands as separate files in `commands/`. |
| Tanzania time tools | Local time and date commands for East Africa. |
| Health endpoint | Check API and WhatsApp connection status. |
| Configurable setup | Set prefix, port, website origin and session folder using environment variables. |

## 🧰 Commands

The following command modules are included:

| Command | Description |
| --- | --- |
| `.menu` | Display the command menu. |
| `.help` | Show command help. |
| `.ping` | Test the bot response. |
| `.alive` | Show bot status and uptime. |
| `.owner` | Display administrator support information. |
| `.time` | Show the current Tanzania time. |
| `.date` | Show the current Tanzania date. |
| `.repo` | Show the official repository address. |

**Default prefix:** `.`

To add a command, create a file such as `commands/hello.js` and export a default async function:

```js
export default async ({ sock, message, args, config }) => {
  const reply = args.join(' ') || 'BADBOY-XMD is ready.';
  await sock.sendMessage(
    message.key.remoteJid,
    { text: reply },
    { quoted: message }
  );
};
```

Then send `.hello` in WhatsApp.

## 📲 Pair your WhatsApp account

1. Open the BADBOY-XMD pairing website.
2. Enter the phone number for the WhatsApp account you own or are authorized to manage.
3. Request the pairing code.
4. In WhatsApp, open **Linked devices → Link a device → Link with phone number**.
5. Enter the code shown by the website.

**Security:** Never give your pairing code or session folder to another person. Do not publish session files, credentials, or private environment variables.

## ⚙️ Installation

### Requirements

- Node.js 20 or newer
- npm
- A host that supports a continuously running Node.js process
- Persistent storage for the WhatsApp session directory

### Run locally

```bash
git clone https://github.com/Badboy-tz/BADBOY-XMD.git
cd BADBOY-XMD
npm install
cp .env.example .env
npm start
```

Edit the private `.env` file before starting the bot. Never commit it.

### Environment variables

| Variable | Purpose | Example |
| --- | --- | --- |
| `PREFIX` | Command prefix | `.` |
| `PORT` | HTTP API port | `3000` |
| `OWNER_NUMBER` | Administrator number setting | Leave blank until configured |
| `WEBSITE_ORIGIN` | Exact origin allowed to call the API | `https://your-site.vercel.app` |
| `SESSION_DIR` | Private session storage folder | `./sessions` |
| `PAIR_REQUEST_LIMIT` | Pairing requests allowed per IP per minute | `5` |
| `LOG_LEVEL` | Server logging level | `info` |

## 🌐 Pairing API reference

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Check API and WhatsApp connection status. |
| `POST` | `/api/pair` | Request a pairing code. |

Example request:

```http
POST /api/pair
Content-Type: application/json

{
  "number": "2557XXXXXXXX"
}
```

The number must include its country calling code. The API applies a basic per-IP request limit and returns a pairing code only when the WhatsApp socket is available.

## ☁️ Hosting and deployment

The project has two parts:

- **Website:** the root `index.html` can be deployed as a static site, including on Vercel.
- **Bot backend:** `index.js` must run on a host that supports long-running Node.js processes, WebSocket connections and persistent storage.

Possible hosting platforms to investigate:

<div align="center">

| Platform | Website | Bot backend |
| --- | :---: | :---: |
| Vercel | ✓ | Not suitable for a continuously running Baileys socket |
| Railway | ✓ | Check current plan and persistent-volume support |
| Render | ✓ | Check current plan and persistent-disk support |
| KataBump | — | Check current Node.js and storage options |
| Replit | ✓ | Check current always-on hosting options |

</div>

Hosting plans and free-tier limits can change. A free web deployment does not necessarily mean the WhatsApp bot can stay online continuously.

### Connect the website to the backend

If the website and bot use different domains, set the backend URL before the website's main script:

```html
<script>
  window.BBX_API_URL = "https://YOUR-BACKEND-DOMAIN";
</script>
```

Then set `WEBSITE_ORIGIN` on the backend to the exact website origin, for example `https://your-site.vercel.app`.

## 🗂️ Project structure

```text
BADBOY-XMD/
├── commands/
│   ├── alive.js
│   ├── date.js
│   ├── help.js
│   ├── menu.js
│   ├── owner.js
│   ├── ping.js
│   ├── repo.js
│   └── time.js
├── index.html
├── index.js
├── pair.js
├── config.js
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## 🔐 Responsible use and privacy

- Pair only accounts you own or have permission to manage.
- Keep `.env`, session files and pairing codes private.
- Do not use the bot for spam, harassment or unwanted bulk messaging.
- Respect other people's privacy and WhatsApp's terms.
- Baileys is an unofficial WhatsApp Web client library; it is not affiliated with or endorsed by WhatsApp or Meta.

## 🛠️ Troubleshooting

**The pairing API is unavailable**
- Confirm the backend process is running.
- Check the host logs and the `PORT` setting.
- Open `/health` on the backend domain.

**The website cannot reach the backend**
- Confirm `window.BBX_API_URL` contains the correct HTTPS backend URL.
- Set `WEBSITE_ORIGIN` to the exact website origin.
- Check the browser console and backend logs for CORS or network errors.

**The bot disconnects after restarting**
- Confirm the host provides persistent storage.
- Make sure `SESSION_DIR` points to that persistent location.
- Never upload the session directory to GitHub.

## 🤝 Contributing

Suggestions and bug reports are welcome through [GitHub Issues](https://github.com/Badboy-tz/BADBOY-XMD/issues). Keep changes focused, test them before opening a pull request, and never include private credentials or session data.

## 📌 Project status

BADBOY-XMD is a work in progress. The repository code and deployment configuration should be tested on the chosen host before relying on the bot in production.

<div align="center">

### 🔴 BADBOY-XMD

**ONE BOT. ENDLESS POSSIBILITIES.**

Built for the BADBOY-XMD project.

[⭐ Open the repository](https://github.com/Badboy-tz/BADBOY-XMD)

</div>
