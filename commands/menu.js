export default async ({ sock, message, config }) => {
  const text = [
    '┏━━〔 BADBOY-XMD 〕━━┓',
    '┃',
    '┃  .menu  — Show commands',
    '┃  .ping  — Check response',
    '┃  .alive — Bot status',
    '┃  .help  — Help information',
    '┃  .owner — Owner contact',
    '┃  .sticker — Sticker help',
    '┃',
    '┗━━━━━━━━━━━━━━━━━━┛',
    'BADBOY-XMD • ONE BOT. ENDLESS POSSIBILITIES.'
  ].join('\n');
  await sock.sendMessage(message.key.remoteJid, { text }, { quoted: message });
};