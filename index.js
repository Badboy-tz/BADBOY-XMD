import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import pino from 'pino';
import makeWASocket, {
  Browsers, DisconnectReason, fetchLatestBaileysVersion,
  useMultiFileAuthState
} from '@whiskeysockets/baileys';
import { config } from './config.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || !config.websiteOrigin || origin === config.websiteOrigin) return callback(null, true);
    return callback(new Error('Origin not allowed'));
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));

let sock;
let connected = false;
const pending = new Map();
const requestCounts = new Map();
const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

app.get('/health', (_req, res) => res.json({
  ok: true, name: config.name, whatsapp: connected ? 'connected' : 'disconnected'
}));

// Pair only a WhatsApp account you own or are authorized to manage.
// Never return or log the session credentials.
app.post('/api/pair', async (req, res) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const recent = (requestCounts.get(ip) || []).filter(t => now - t < 60_000);
  if (recent.length >= config.pairRequestLimit) {
    requestCounts.set(ip, recent);
    return res.status(429).json({ message: 'Too many requests. Wait one minute and try again.' });
  }
  recent.push(now);
  requestCounts.set(ip, recent);

  const number = String(req.body?.number || '').replace(/\D/g, '');
  if (!/^\d{8,15}$/.test(number)) {
    return res.status(400).json({ message: 'Enter a valid phone number with country code.' });
  }
  if (!sock) {
    return res.status(503).json({ message: 'WhatsApp pairing service is starting. Wait a few seconds and try again.' });
  }
  if (pending.has(number)) return res.status(409).json({ message: 'A pairing request for this number is already in progress.' });

  pending.set(number, now);
  try {
    const code = await sock.requestPairingCode(number);
    const formatted = String(code).replace(/[^A-Z0-9]/gi, '').toUpperCase();
    if (formatted.length !== 8) throw new Error('WhatsApp returned an unexpected pairing code.');
    return res.json({ code: formatted });
  } catch (error) {
    logger.warn({ err: error.message }, 'Pairing request failed');
    return res.status(502).json({ message: 'Could not create a pairing code. Check the number and try again.' });
  } finally {
    setTimeout(() => pending.delete(number), 30_000).unref?.();
  }
});

app.listen(config.port, '0.0.0.0', () => logger.info({ port: config.port }, 'BADBOY-XMD API started'));

async function startBot() {
  fs.mkdirSync(config.sessionDir, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(config.sessionDir);
  const { version } = await fetchLatestBaileysVersion();
  sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: Browsers.ubuntu('BADBOY-XMD'),
    printQRInTerminal: false,
    markOnlineOnConnect: false,
    syncFullHistory: false
  });

  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr) logger.info('A QR login is available in the server logs only if you enable a QR display locally.');
    if (connection === 'open') {
      connected = true;
      logger.info('WhatsApp connected. Pairing API is ready.');
    }
    if (connection === 'close') {
      connected = false;
      const status = lastDisconnect?.error?.output?.statusCode;
      if (status !== DisconnectReason.loggedOut) {
        logger.warn('Connection closed; reconnecting...');
        setTimeout(startBot, 3000);
      } else {
        logger.error('WhatsApp session logged out. Remove the private session folder and pair again.');
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const message of messages) {
      if (!message.message || message.key.fromMe || message.key.remoteJid === 'status@broadcast') continue;
      const text = message.message.conversation ||
        message.message.extendedTextMessage?.text || '';
      if (!text.startsWith(config.prefix)) continue;
      const [rawCommand, ...args] = text.slice(config.prefix.length).trim().split(/\s+/);
      const command = rawCommand?.toLowerCase();
      if (!command || !/^[a-z0-9_-]+$/.test(command)) continue;
      try {
        const mod = await import(`./commands/${command}.js`).catch(() => null);
        if (!mod?.default) {
          await sock.sendMessage(message.key.remoteJid, { text: `Unknown command. Send ${config.prefix}menu to see commands.` }, { quoted: message });
          continue;
        }
        await mod.default({ sock, message, args, config });
      } catch (error) {
        logger.error({ err: error.message, command }, 'Command failed');
        await sock.sendMessage(message.key.remoteJid, { text: 'Command failed. Please try again.' }, { quoted: message });
      }
    }
  });
}

startBot().catch(error => {
  logger.error({ err: error.message }, 'Bot startup failed');
  process.exitCode = 1;
});

process.on('SIGINT', () => { logger.info('Shutting down'); process.exit(0); });
process.on('SIGTERM', () => { logger.info('Shutting down'); process.exit(0); });