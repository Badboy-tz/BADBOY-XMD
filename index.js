import * as baileys from '@whiskeysockets/baileys';
import pino from 'pino';
import { getPhoneNumber, printPairingCode } from './pair.js';

const makeWASocket = baileys.default?.default || baileys.default || baileys.makeWASocket;
const { DisconnectReason, fetchLatestBaileysVersion, useMultiFileAuthState } = baileys;

const OWNER_NUMBER = (process.env.OWNER_NUMBER || '').replace(/\D/g, '');
const PREFIX = process.env.PREFIX || '.';
const AUTH_FOLDER = process.env.AUTH_FOLDER || './session';
const logger = pino({ level: process.env.LOG_LEVEL || 'silent' });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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

async function startBot() {
  if (typeof makeWASocket !== 'function') {
    throw new TypeError('Baileys socket export is unavailable. Reinstall dependencies with npm install.');
  }
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_FOLDER);
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version,
    auth: state,
    logger,
    printQRInTerminal: false,
    browser: ['BADBOY-XMD', 'Chrome', '3.0.0'],
    markOnlineOnConnect: false,
    syncFullHistory: false
  });
  sock.ev.on('creds.update', saveCreds);

  if (!state.creds.registered) {
    try {
      const number = await getPhoneNumber();
      await sleep(2500);
      await printPairingCode(sock, number);
    } catch (error) {
      console.error('Pairing failed:', error.message);
      process.exit(1);
    }
  }

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') console.log('✅ BADBOY-XMD connected successfully.');
    if (connection === 'close') {
      const status = lastDisconnect?.error?.output?.statusCode;
      if (status === DisconnectReason.loggedOut) {
        console.error('WhatsApp session logged out. Remove the session folder and pair again.');
        process.exit(1);
      }
      console.log('Connection closed. Reconnecting...');
      setTimeout(() => startBot().catch((err) => console.error('Reconnect error:', err)), 3000);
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
      const args = parts;
      const isGroup = jid.endsWith('@g.us');
      const sender = isGroup ? (msg.key.participant || '') : jid;
      const senderNumber = sender.split('@')[0].replace(/\D/g, '');
      const isOwner = Boolean(OWNER_NUMBER && senderNumber === OWNER_NUMBER);

      try {
        if (command === 'menu' || command === 'help') {
          await sock.sendMessage(jid, { text:
            '*🔥 BADBOY-XMD COMMANDS 🔥*\n\n' +
            '.menu — Show commands\n.ping — Check bot response\n.alive — Bot status\n' +
            '.owner — Owner contact\n.joke — Random joke\n.tagall [message] — Mention group members\n' +
            '.kick @user — Remove a group member (admins only)\n\n_BADBOY-XMD | Built to serve_'
          });
        } else if (command === 'ping') {
          await sock.sendMessage(jid, { text: '🏓 Pong! BADBOY-XMD is online.' });
        } else if (command === 'alive') {
          await sock.sendMessage(jid, { text: '🔥 BADBOY-XMD IS ALIVE\nStatus: Online ✅' });
        } else if (command === 'owner') {
          await sock.sendMessage(jid, { text: OWNER_NUMBER
            ? '👑 BADBOY-XMD OWNER\nhttps://wa.me/' + OWNER_NUMBER
            : 'Set OWNER_NUMBER in the hosting environment variables.' });
        } else if (command === 'joke') {
          const jokes = [
            'Why did the computer get cold? It left its Windows open. 😂',
            'Why was the phone wearing glasses? It lost its contacts. 🤓',
            'Why do programmers prefer dark mode? Because light attracts bugs. 🐛'
          ];
          await sock.sendMessage(jid, { text: jokes[Math.floor(Math.random() * jokes.length)] });
        } else if (command === 'tagall') {
          if (!isGroup) {
            await sock.sendMessage(jid, { text: 'This command works in groups only.' });
            continue;
          }
          const metadata = await sock.groupMetadata(jid);
          const mentions = metadata.participants.map((p) => p.id).filter(Boolean);
          const tagged = mentions.map((id) => '@' + id.split('@')[0]).join(' ');
          await sock.sendMessage(jid, {
            text: '📢 BADBOY-XMD TAG ALL\n' + (args.join(' ') || 'Attention everyone!') + '\n\n' + tagged,
            mentions
          });
        } else if (command === 'kick') {
          if (!isGroup) {
            await sock.sendMessage(jid, { text: 'This command works in groups only.' });
            continue;
          }
          const metadata = await sock.groupMetadata(jid);
          const botNumber = sock.user.id.split(':')[0];
          const botMember = metadata.participants.find((p) => p.id.split('@')[0].split(':')[0] === botNumber);
          const senderMember = metadata.participants.find((p) => p.id.split('@')[0].split(':')[0] === sender.split('@')[0].split(':')[0]);
          const botIsAdmin = botMember?.admin === 'admin' || botMember?.admin === 'superadmin';
          const senderIsAdmin = senderMember?.admin === 'admin' || senderMember?.admin === 'superadmin' || isOwner;
          if (!botIsAdmin || !senderIsAdmin) {
            await sock.sendMessage(jid, { text: 'The bot and the person using this command must be group admins.' });
            continue;
          }
          const mentioned = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
          if (!mentioned.length) {
            await sock.sendMessage(jid, { text: 'Tag the member to remove. Example: .kick @user' });
            continue;
          }
          await sock.groupParticipantsUpdate(jid, mentioned, 'remove');
          await sock.sendMessage(jid, { text: '✅ Group member removal request completed.' });
        }
      } catch (error) {
        console.error('Command error (' + command + '):', error.message);
        await sock.sendMessage(jid, { text: '❌ Command failed. Check bot permissions and try again.' }).catch(() => {});
      }
    }
  });
}

startBot().catch((error) => {
  console.error('❌ BADBOY-XMD failed to start:', error);
  process.exit(1);
});