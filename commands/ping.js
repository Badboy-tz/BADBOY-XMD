export default async ({ sock, message }) => {
  const start = Date.now();
  const sent = await sock.sendMessage(message.key.remoteJid, { text: 'Pong!' }, { quoted: message });
  const ms = Date.now() - start;
  await sock.sendMessage(message.key.remoteJid, { text: `Response: ${ms}ms` }, { quoted: sent });
};