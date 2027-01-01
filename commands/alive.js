export default async ({ sock, message, config }) => {
  const uptime = process.uptime();
  const hours = Math.floor(uptime / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);
  await sock.sendMessage(message.key.remoteJid, {
    text: `✅ ${config.name} is online.\nUptime: ${hours}h ${minutes}m\nPrefix: ${config.prefix}`
  }, { quoted: message });
};