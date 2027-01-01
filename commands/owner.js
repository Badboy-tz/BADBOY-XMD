export default async ({ sock, message, config }) => {
  await sock.sendMessage(message.key.remoteJid, {
    text: config.owner
      ? '〔 BADBOY-XMD OWNER 〕\nContact the administrator through the official support channel.'
      : '〔 BADBOY-XMD OWNER 〕\nOwner contact has not been configured.'
  }, { quoted: message });
};
