import * as baileys from '@whiskeysockets/baileys';
import express from 'express';
import cors from 'cors';
import pino from 'pino';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createSessionId, restoreSessionId } from './pair.js';

const makeWASocket = baileys.default?.default || baileys.default || baileys.makeWASocket;
const { DisconnectReason, fetchLatestBaileysVersion, useMultiFileAuthState } = baileys;
const OWNER_NUMBER = (process.env.OWNER_NUMBER || '').replace(/\D/g, '');
const PREFIX = process.env.PREFIX || '.';
const AUTH_FOLDER = process.env.AUTH_FOLDER || './session';
const PORT = Number(process.env.PORT || 3000);
const logger = pino({ level: process.env.LOG_LEVEL || 'silent' });
const app = express();
const activePairs = new Map();
const requests = new Map();

app.use(cors({ origin: process.env.SITE_ORIGIN || '*', methods: ['GET', 'POST'], allowedHeaders: ['Content-Type'] }));
app.use(express.json({ limit: '20kb' }));
app.get('/health', (_req, res) => res.json({ ok: true, service: 'BADBOY-XMD', status: 'online' }));
app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'BADBOY-XMD pairing API' }));

function cleanNumber(value) { return String(value || '').replace(/\D/g, '').replace(/^0+/, ''); }
function getText(message) {
  let msg = message;
  while (msg) {
    if (msg.conversation) return msg.conversation;
    if (msg.extendedTextMessage?.text) return msg.extendedTextMessage.text;
    if (msg.imageMessage?.caption) return msg.imageMessage.caption;
    if (msg.videoMessage?.caption) return msg.videoMessage.caption;
    msg = msg.ephemeralMessage?.message || msg.viewOnceMessage?.message ||
      msg.viewOnceMessageV2?.message || msg.documentWithCaptionMessage?.message;
  }
  return '';
}
function isAdmin(participant) { return participant?.admin === 'admin' || participant?.admin === 'superadmin'; }
function safeMath(expression) {
  const input = String(expression).replace(/\s+/g, '');
  if (!input || input.length > 80 || !/^[0-9.+\-*/()%]+$/.test(input)) throw new Error('Use numbers and + - * / % ( ).');
  const tokens = input.match(/\d+(?:\.\d+)?|[()+\-*/%]/g) || [];
  if (tokens.join('') !== input) throw new Error('Invalid calculation.');
  let index = 0;
  function primary() {
    const token = tokens[index++];
    if (token === '(') {
      const value = sum();
      if (tokens[index++] !== ')') throw new Error('Missing closing parenthesis.');
      return value;
    }
    if (token === '+' || token === '-') return (token === '-' ? -1 : 1) * primary();
    const number = Number(token);
    if (!Number.isFinite(number)) throw new Error('Invalid number.');
    return number;
  }
  function product() {
    let value = primary();
    while (['*', '/', '%'].includes(tokens[index])) {
      const op = tokens[index++], right = primary();
      if ((op === '/' || op === '%') && right === 0) throw new Error('Cannot divide by zero.');
      value = op === '*' ? value * right : op === '/' ? value / right : value % right;
    }
    return value;
  }
  function sum() {
    let value = product();
    while (tokens[index] === '+' || tokens[index] === '-') {
      const op = tokens[index++], right = product();
      value = op === '+' ? value + right : value - right;
    }
    return value;
  }
  const result = sum();
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error('Invalid calculation.');
  return Number(result.toFixed(8));
}

async function sendSessionToUser(sock, number, authDir) {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  const sessionId = await createSessionId(authDir);
  const message = '*BADBOY-XMD SESSION ID*\\n\\nCopy the complete value below into the SESSION_ID environment variable on your own bot host. Keep it private. Anyone with this value may access your linked WhatsApp session.\\n\\n' + sessionId;
  if (message.length < 60000) {
    await sock.sendMessage(number + '@s.whatsapp.net', { text: message });
  } else {
    await sock.sendMessage(number + '@s.whatsapp.net', {
      document: Buffer.from(sessionId, 'utf8'), mimetype: 'text/plain',
      fileName: 'BADBOY-XMD-SESSION.txt', caption: 'Your private BADBOY-XMD SESSION_ID. Keep this file secret.'
    });
  }
}

app.post('/api/pair', async (req, res) => {
  const number = cleanNumber(req.body?.phone || req.body?.phoneNumber);
  if (number.length < 8 || number.length > 15) return res.status(400).json({ error: 'Enter a valid phone number with country code.' });
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  if (now - (requests.get(ip) || 0) < 12000) return res.status(429).json({ error: 'Please wait 12 seconds before requesting another code.' });
  requests.set(ip, now);
  if (activePairs.has(number)) return res.status(409).json({ error: 'A pairing request is already active for this number. Wait or try again shortly.' });

  const authDir = path.resolve('./pairing_sessions', number);
  let sock;
  try {
    await fs.rm(authDir, { recursive: true, force: true });
    const { state, saveCreds } = await useMultiFileAuthState(authDir);
    const { version } = await fetchLatestBaileysVersion();
    sock = makeWASocket({
      version, auth: state, logger, printQRInTerminal: false,
      browser: ['BADBOY-XMD', 'Chrome', '4.0.0'],
      markOnlineOnConnect: false, syncFullHistory: false
    });
    sock.ev.on('creds.update', () => saveCreds().catch((err) => console.error('Pair credential save failed:', err.message)));
    const entry = { sock, authDir, createdAt: now, delivered: false };
    activePairs.set(number, entry);

    sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
      if (connection === 'open' && !entry.delivered) {
        entry.delivered = true;
        try {
          await sendSessionToUser(sock, number, authDir);
          console.log('Session delivered to paired number ending ' + number.slice(-4));
        } catch (err) {
          console.error('Session delivery failed:', err.message);
        } finally {
          activePairs.delete(number);
          setTimeout(async () => {
            try { sock.end(undefined); } catch {}
            await fs.rm(authDir, { recursive: true, force: true }).catch(() => {});
          }, 1500);
        }
      }
      if (connection === 'close' && !entry.delivered) {
        const status = lastDisconnect?.error?.output?.statusCode;
        activePairs.delete(number);
        if (status) console.log('Pairing socket closed with status ' + status);
        await fs.rm(authDir, { recursive: true, force: true }).catch(() => {});
      }
    });

    await new Promise((resolve) => setTimeout(resolve, 1800));
    const code = await sock.requestPairingCode(number);
    res.json({ ok: true, code, expiresIn: 300, message: 'Enter the code in WhatsApp Linked Devices. Your SESSION_ID will be sent to the linked WhatsApp chat after connection.' });
    setTimeout(async () => {
      const current = activePairs.get(number);
      if (current === entry && !entry.delivered) {
        activePairs.delete(number);
        try { sock.end(undefined); } catch {}
        await fs.rm(authDir, { recursive: true, force: true }).catch(() => {});
      }
    }, 5 * 60 * 1000);
  } catch (error) {
    activePairs.delete(number);
    if (sock) try { sock.end(undefined); } catch {}
    await fs.rm(authDir, { recursive: true, force: true }).catch(() => {});
    console.error('Pairing request failed:', error.message);
    res.status(500).json({ error: 'Could not generate a pairing code. Check the KataBump console and try again.' });
  }
});

async function startBot() {
  if (typeof makeWASocket !== 'function') throw new TypeError('Baileys socket export is unavailable. Run npm install after updating package.json.');
  if (process.env.SESSION_ID) await restoreSessionId(process.env.SESSION_ID, AUTH_FOLDER);
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_FOLDER);
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version, auth: state, logger, printQRInTerminal: false,
    browser: ['BADBOY-XMD', 'Chrome', '4.0.0'],
    markOnlineOnConnect: false, syncFullHistory: false
  });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') console.log('✅ BADBOY-XMD connected successfully.');
    if (connection === 'close') {
      const status = lastDisconnect?.error?.output?.statusCode;
      if (status === DisconnectReason.loggedOut) {
        console.error('WhatsApp session logged out. Remove SESSION_ID and pair again.');
        process.exit(1);
      }
      console.log('WhatsApp disconnected. Reconnecting in 4 seconds...');
      setTimeout(() => startBot().catch((err) => console.error('Reconnect failed:', err.message)), 4000);
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;
      const jid = msg.key.remoteJid;
      if (!jid || jid === 'status@broadcast') continue;
      const body = getText(msg.message).trim();
      if (!body.startsWith(PREFIX)) continue;
      const parts = body.slice(PREFIX.length).trim().split(/\s+/);
      const command = (parts.shift() || '').toLowerCase();
      const args = parts, text = args.join(' ');
      const group = jid.endsWith('@g.us');
      const sender = group ? (msg.key.participant || '') : jid;
      const senderNumber = sender.split('@')[0].replace(/\D/g, '');
      const isOwner = Boolean(OWNER_NUMBER && senderNumber === OWNER_NUMBER);

      try {
        if (command === 'menu' || command === 'help') {
          await sock.sendMessage(jid, { text:
            '*🔥 BADBOY-XMD COMMAND MENU 🔥*\\n\\n*GENERAL*\\n.ping\\n.alive\\n.owner\\n.time\\n.date\\n.joke\\n.quote\\n.jid\\n' +
            '.echo <text>\\n.reverse <text>\\n.upper <text>\\n.lower <text>\\n.calc <math>\\n\\n' +
            '*GROUP*\\n.groupinfo\\n.admins\\n.tagall [message]\\n.hidetag [message]\\n.kick @user\\n.promote @user\\n.demote @user\\n.invite\\n\\n' +
            '_Prefix: ' + PREFIX + ' | BADBOY-XMD_'
          });
        } else if (command === 'ping') {
          await sock.sendMessage(jid, { text: '🏓 Pong! ' + (Date.now() % 1000) + 'ms' });
        } else if (command === 'alive') {
          await sock.sendMessage(jid, { text: '🔥 BADBOY-XMD is online and ready.' });
        } else if (command === 'owner') {
          await sock.sendMessage(jid, { text: OWNER_NUMBER ? '👑 BADBOY-XMD OWNER\\nhttps://wa.me/' + OWNER_NUMBER : 'Set OWNER_NUMBER in your environment variables.' });
        } else if (command === 'time') {
          await sock.sendMessage(jid, { text: '🕒 ' + new Date().toLocaleTimeString('en-GB', { timeZone: process.env.TIMEZONE || 'Africa/Dar_es_Salaam' }) });
        } else if (command === 'date') {
          await sock.sendMessage(jid, { text: '📅 ' + new Date().toLocaleDateString('en-GB', { timeZone: process.env.TIMEZONE || 'Africa/Dar_es_Salaam', dateStyle: 'full' }) });
        } else if (command === 'joke') {
          const jokes = ['Why do programmers prefer dark mode? Because light attracts bugs. 🐛', 'Why did the computer get cold? It left its Windows open. 😂', 'I told my computer I needed a break, and it said: no problem, I will go to sleep.'];
          await sock.sendMessage(jid, { text: jokes[Math.floor(Math.random() * jokes.length)] });
        } else if (command === 'quote') {
          const quotes = ['Great things are done by a series of small things brought together.', 'Stay curious. Keep learning. Keep building.', 'Consistency turns effort into progress.'];
          await sock.sendMessage(jid, { text: '💡 ' + quotes[Math.floor(Math.random() * quotes.length)] });
        } else if (command === 'jid') {
          await sock.sendMessage(jid, { text: 'Chat JID: ' + jid });
        } else if (command === 'echo') {
          await sock.sendMessage(jid, { text: text || 'Usage: .echo your text' });
        } else if (command === 'reverse') {
          await sock.sendMessage(jid, { text: text ? [...text].reverse().join('') : 'Usage: .reverse your text' });
        } else if (command === 'upper') {
          await sock.sendMessage(jid, { text: text ? text.toUpperCase() : 'Usage: .upper your text' });
        } else if (command === 'lower') {
          await sock.sendMessage(jid, { text: text ? text.toLowerCase() : 'Usage: .lower your text' });
        } else if (command === 'calc') {
          try { await sock.sendMessage(jid, { text: '🧮 ' + safeMath(text) }); }
          catch (err) { await sock.sendMessage(jid, { text: 'Calculation error: ' + err.message }); }
        } else if (command === 'groupinfo') {
          if (!group) { await sock.sendMessage(jid, { text: 'This command works in groups only.' }); continue; }
          const meta = await sock.groupMetadata(jid);
          await sock.sendMessage(jid, { text: '*GROUP INFO*\\nName: ' + meta.subject + '\\nMembers: ' + meta.participants.length + '\\nAdmins: ' + meta.participants.filter(isAdmin).length });
        } else if (command === 'admins') {
          if (!group) { await sock.sendMessage(jid, { text: 'This command works in groups only.' }); continue; }
          const meta = await sock.groupMetadata(jid);
          const admins = meta.participants.filter(isAdmin);
          await sock.sendMessage(jid, { text: '*GROUP ADMINS*\\n' + admins.map((p) => '@' + p.id.split('@')[0]).join('\\n'), mentions: admins.map((p) => p.id) });
        } else if (command === 'tagall' || command === 'hidetag') {
          if (!group) { await sock.sendMessage(jid, { text: 'This command works in groups only.' }); continue; }
          const meta = await sock.groupMetadata(jid);
          const mentions = meta.participants.map((p) => p.id).filter(Boolean);
          const tagged = command === 'tagall' ? mentions.map((id) => '@' + id.split('@')[0]).join(' ') : '';
          await sock.sendMessage(jid, { text: (text || 'Attention everyone!') + (tagged ? '\\n\\n' + tagged : ''), mentions });
        } else if (['kick', 'promote', 'demote'].includes(command)) {
          if (!group) { await sock.sendMessage(jid, { text: 'This command works in groups only.' }); continue; }
          const meta = await sock.groupMetadata(jid);
          const botNumber = sock.user.id.split(':')[0];
          const botMember = meta.participants.find((p) => p.id.split('@')[0].split(':')[0] === botNumber);
          const senderMember = meta.participants.find((p) => p.id.split('@')[0].split(':')[0] === sender.split('@')[0].split(':')[0]);
          if (!isAdmin(botMember) || (!isAdmin(senderMember) && !isOwner)) {
            await sock.sendMessage(jid, { text: 'The bot and you must be group admins to use this command.' });
            continue;
          }
          const targets = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
          if (!targets.length) { await sock.sendMessage(jid, { text: 'Mention a member first.' }); continue; }
          const action = command === 'kick' ? 'remove' : command;
          await sock.groupParticipantsUpdate(jid, targets, action);
          await sock.sendMessage(jid, { text: '✅ ' + command + ' command completed.' });
        } else if (command === 'invite') {
          if (!group) { await sock.sendMessage(jid, { text: 'This command works in groups only.' }); continue; }
          const meta = await sock.groupMetadata(jid);
          const botNumber = sock.user.id.split(':')[0];
          const botMember = meta.participants.find((p) => p.id.split('@')[0].split(':')[0] === botNumber);
          if (!isAdmin(botMember)) { await sock.sendMessage(jid, { text: 'The bot must be a group admin.' }); continue; }
          const code = await sock.groupInviteCode(jid);
          await sock.sendMessage(jid, { text: 'Group invite link: https://chat.whatsapp.com/' + code });
        }
      } catch (error) {
        console.error('Command error (' + command + '):', error.message);
        await sock.sendMessage(jid, { text: '❌ Command failed. Check permissions and try again.' }).catch(() => {});
      }
    }
  });
}

app.listen(PORT, () => console.log('🌐 BADBOY-XMD API listening on port ' + PORT));
if (process.env.SESSION_ID || process.env.START_BOT === 'true') {
  startBot().catch((error) => {
    console.error('❌ BADBOY-XMD bot failed to start:', error);
    process.exit(1);
  });
} else {
  console.log('Pairing API mode. Set SESSION_ID to run the WhatsApp bot on this server.');
}