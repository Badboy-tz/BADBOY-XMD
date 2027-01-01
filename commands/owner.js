export default async ({ sock, message, config }) => {
  await sock.sendMessage(message.key.remoteJid, {
    text: config.owner ? `Bot owner: +${config.owner}` : 'Owner number has not been configured by the administrator.'
  }, { quoted: message });
};