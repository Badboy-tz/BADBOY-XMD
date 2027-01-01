export default async ({ sock, message }) => {
  await sock.sendMessage(message.key.remoteJid, {
    text: '〔 BADBOY-XMD REPOSITORY 〕\nhttps://github.com/Badboy-tz/BADBOY-XMD'
  }, { quoted: message });
};
