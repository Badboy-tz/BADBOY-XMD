export default async ({ sock, message, config }) => {
  const text = [
    '┏━━〔 BADBOY-XMD 〕━━┓',
    '┃',
    '┃  .menu   — Show all commands',
    '┃  .ping   — Check bot response',
    '┃  .alive  — Bot status and uptime',
    '┃  .help   — Help information',
    '┃  .owner  — Owner contact',
    '┃  .time   — Tanzania local time',
    '┃  .date   — Tanzania local date',
    '┃  .repo   — Project repository',
    '┃',
    '┗━━━━━━━━━━━━━━━━━━┛',
    'Prefix: ' + config.prefix,
    'BADBOY-XMD • ONE BOT. ENDLESS POSSIBILITIES.'
  ].join('\n');
  await sock.sendMessage(message.key.remoteJid, { text }, { quoted: message });
};
