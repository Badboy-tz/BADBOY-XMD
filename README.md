# BADBOY-XMD

WhatsApp bot, real pairing API, and Vercel pairing website.

## Architecture

- KataBump runs the persistent Node.js backend and pairing API.
- Vercel serves the static pairing website.
- A user enters their own WhatsApp number, links with the real pairing code, and receives a private SESSION_ID in the linked WhatsApp chat.

The Vercel website cannot generate a pairing code itself. It calls the KataBump backend at POST /api/pair.

## Commands

| Command | Purpose |
|---|---|
| .menu / .help | Show commands |
| .ping | Test response |
| .alive | Bot status |
| .owner | Owner contact |
| .time | Tanzania time |
| .date | Current date |
| .joke | Random joke |
| .quote | Random quote |
| .jid | Show chat ID |
| .echo text | Repeat text |
| .reverse text | Reverse text |
| .upper text | Uppercase text |
| .lower text | Lowercase text |
| .calc expression | Basic arithmetic |
| .groupinfo | Group details |
| .admins | List admins |
| .tagall text | Mention all members |
| .hidetag text | Mention all without listing names |
| .kick @user | Remove member; bot and caller need admin rights |
| .promote @user | Promote member; bot and caller need admin rights |
| .demote @user | Demote admin; bot and caller need admin rights |
| .invite | Get group invite link; bot must be admin |

## KataBump setup

1. Use Node.js 20 or newer.
2. Set the startup command to npm start.
3. Pull or upload the repository and run npm install.
4. Configure these environment variables:

| Variable | Purpose |
|---|---|
| PORT | Use the port supplied by KataBump |
| OWNER_NUMBER | Owner number with country code, digits only |
| PREFIX | Command prefix; default is a dot |
| TIMEZONE | Default is Africa/Dar_es_Salaam |
| SITE_ORIGIN | Your Vercel website origin |
| SESSION_ID | Private session value; required to run the WhatsApp bot |

5. Start the service. Without SESSION_ID it runs in pairing-API mode.
6. Check https://YOUR-KATABUMP-DOMAIN/health and expect JSON containing ok:true.

## Vercel setup

1. Import this GitHub repository into Vercel.
2. Deploy the root index.html as a static website.
3. Edit index.html and replace the API_BASE_URL placeholder with your public KataBump HTTPS server URL.
4. Redeploy the Vercel site.
5. Set KataBump SITE_ORIGIN to the Vercel URL and restart KataBump.

The site posts JSON containing the phone number to https://YOUR-KATABUMP-DOMAIN/api/pair.

## Pairing flow

1. Open the Vercel website and enter your own WhatsApp number with country code.
2. Enter the pairing code in WhatsApp > Linked devices > Link a device > Link with phone number instead.
3. After the connection opens, the pairing service sends a private BADBOY-XMD SESSION_ID to the linked WhatsApp account.
4. Copy the complete session value into the SESSION_ID environment variable on your own bot host and restart the bot.

## Security

A session ID is equivalent to access to the linked WhatsApp session. Never publish it, share it, or commit it to GitHub. Only pair accounts you own or are authorized to manage. The pairing backend deletes temporary authentication files after attempting to deliver the session. Do not run multiple active copies of the same session.

This project uses the Baileys library and is not an official WhatsApp product. Test the health endpoint and complete a real pairing before treating the service as live.
