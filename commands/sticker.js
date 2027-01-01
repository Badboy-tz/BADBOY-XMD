export default async ({ sock, message }) => {
  await sock.sendMessage(message.key.remoteJid, {
    text: 'Sticker tools are being prepared. Send an image with the caption .sticker in a future release.'
  }, { quoted: message });
};