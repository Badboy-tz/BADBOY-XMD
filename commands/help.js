export default async ({ sock, message, config }) => {
  await sock.sendMessage(message.key.remoteJid, {
    text: `BADBOY-XMD HELP\n\nUse ${config.prefix}menu to view available commands.\nCommands are modular and can be added in the commands folder.`
  }, { quoted: message });
};