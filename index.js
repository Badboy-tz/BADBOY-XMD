const { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys')
const qrcode = require('qrcode-terminal')
const pino = require('pino')
const axios = require('axios')
const express = require('express')
const cors = require('cors')

const OWNER = "255761234567"

// ===== PAIR SERVER FOR WEBSITE =====
const app = express()
app.use(cors())
app.use(express.json())
app.get('/', (req, res) => res.send('BADBOY-XMD Online!'))

app.post('/pair', async (req, res) => {
  let number = String(req.body.number || "").replace(/\D/g, "").replace(/^0+/, "")
  if (number.length < 10) return res.json({ message: 'Invalid number' })
  try {
    const { state, saveCreds } = await useMultiFileAuthState('pair_' + number)
    const { version } = await fetchLatestBaileysVersion()
    const sock = makeWASocket({ version, auth: state, logger: pino({ level: 'silent' }), browser: ['BADBOY-XMD', 'Chrome', '2.0.0'] })
    sock.ev.on('creds.update', saveCreds)
    await new Promise(r => setTimeout(r, 3000))
    const code = await sock.requestPairingCode(number)
    res.json({ code: code })
    setTimeout(() => { try { sock.end() } catch {} }, 120000)
  } catch (e) { res.json({ message: 'Failed. Try again.' }) }
})

app.listen(process.env.PORT || 3000, () => console.log('Pair server running'))

// ===== BOT =====
async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth')
  const { version } = await fetchLatestBaileysVersion()
  const sock = makeWASocket({ version, auth: state, logger: pino({ level: 'silent' }), printQRInTerminal: true, browser: ['BADBOY-XMD', 'Chrome', '2.0.0'] })
  sock.ev.on('creds.update', saveCreds)
  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update
    if (qr) qrcode.generate(qr, { small: true })
    if (connection === 'open') console.log('✅ BADBOY-XMD CONNECTED!')
    if (connection === 'close') {
      if (lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start()
    }
  })

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message || msg.key.fromMe) return
    const from = msg.key.remoteJid
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || ""
    if (!text.startsWith('.')) return
    const args = text.slice(1).trim().split(/ +/)
    const cmd = args.shift().toLowerCase()

    if (cmd === 'ping') await sock.sendMessage(from, { text: 'Pong! 🏓 BADBOY-XMD is alive!' })
    if (cmd === 'menu' || cmd === 'help') await sock.sendMessage(from, { text: '*🔥 BADBOY-XMD 🔥*\n\n.ping\n.menu\n.alive\n.owner\n.ai <question>\n.tagall\n.kick @user\n.joke\n\nMade by BAD BOY 👑' })
    if (cmd === 'alive') await sock.sendMessage(from, { text: '🔥 BADBOY-XMD IS ALIVE 🔥\nOwner: BAD BOY\nStatus: Online ✅' })
    if (cmd === 'owner') await sock.sendMessage(from, { text: `👑 OWNER: BAD BOY\nwa.me/${OWNER}` })
    if (cmd === 'joke') await sock.sendMessage(from, { text: '😂 Why did the chicken cross the road? To get to BADBOY-XMD!' })
    if (cmd === 'ai') {
      if (!args.length) return sock.sendMessage(from, { text: 'Use: .ai who is Ronaldo?' })
      try {
        const res = await axios.get(`https://api.primexop.com/api/ai?text=${encodeURIComponent(args.join(' '))}`)
        await sock.sendMessage(from, { text: `*BADBOY AI 🤖*\n\n${res.data.result || res.data.answer || 'No answer'}` })
      } catch { await sock.sendMessage(from, { text: 'AI down, try again' }) }
    }
    if (cmd === 'tagall') {
      if (!from.endsWith('@g.us')) return sock.sendMessage(from, { text: 'Only in groups!' })
      const meta = await sock.groupMetadata(from)
      const members = meta.participants.map(p => p.id)
      await sock.sendMessage(from, { text: `🔥 TAGALL 🔥\n\n${members.map(m => '@' + m.split('@')[0]).join(' ')}\n\n${args.join(' ') || 'Hello!'}`, mentions: members })
    }
    if (cmd === 'kick') {
      const mentioned = msg.message.extendedTextMessage?.contextInfo?.mentionedJid
      if (!mentioned?.length) return sock.sendMessage(from, { text: 'Use: .kick @user' })
      try { await sock.groupParticipantsUpdate(from, mentioned, 'remove'); await sock.sendMessage(from, { text: '✅ Kicked!' }) } catch { await sock.sendMessage(from, { text: 'I need to be admin!' }) }
    }
  })
}
start()
