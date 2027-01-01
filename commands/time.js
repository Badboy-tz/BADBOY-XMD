export default async ({ sock, message }) => {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Dar_es_Salaam',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false
  }).format(new Date());
  await sock.sendMessage(message.key.remoteJid, { text: '🇹🇿 Tanzania time: ' + time }, { quoted: message });
};
