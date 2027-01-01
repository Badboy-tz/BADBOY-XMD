export default async ({ sock, message }) => {
  const date = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Dar_es_Salaam',
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
  }).format(new Date());
  await sock.sendMessage(message.key.remoteJid, { text: '🇹🇿 Tanzania date: ' + date }, { quoted: message });
};
