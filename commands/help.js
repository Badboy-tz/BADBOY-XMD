export default async ({ sock, message, config }) => {
  const text = [
    '〔 BADBOY-XMD HELP 〕',
    '',
    'Available commands:',
    config.prefix + 'menu — Show all commands',
    config.prefix + 'ping — Check response',
    config.prefix + 'alive — Bot status and uptime',
    config.prefix + 'help — Show this help',
    config.prefix + 'owner — Owner contact',
    config.prefix + 'time — Tanzania local time',
    config.prefix + 'date — Tanzania local date',
    config.prefix + 'repo — Project repository',
    '',
    'Send a command beginning with ' + config.prefix + '.'
  ].join('\n');
  await sock.sendMessage(message.key.remoteJid, { text }, { quoted: message });
};
