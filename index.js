// BADBOY-XMD - PAIRING CODE ONLY - NO QR
const { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys')
const pino = require('pino')
const axios = require('axios')
const readline = require('readline')

const OWNER = "255761234567" // CHANGE TO YOUR NUMBER

// Ask for number in console
function askNumber() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  return new Promise((resolve) => {
    rl.question('📱 ENTER YOUR BOT WHATSAPP NUMBER (e.g 255761234567): ', (answer) => {
      rl.close()
      resolve(answer.replace(/\D/g, "").replace(/^0+/, ""))
    })
  })
}

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth')
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: ['BADBOY-XMD', 'Chrome', '2.0.0']
  })

  sock.ev.on('creds.update', saveCreds)

  // IF NOT LINKED YET, ASK FOR NUMBER AND GIVE CODE
  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      const number = process.env.PHONE_NUMBER || await askNumber()
      console.log(`\n⏳ Generating pairing code for ${number}...`)
      try {
        const code = await sock.requestPairingCode(number)
        console.log(`\n========================================`)
        console.log(`🔥 YOUR PAIRING CODE IS: ${code}`)
        console.log(`========================================`)
        console.log(`1. Open WhatsApp on ${number}`)
        console.log(`2. Go to Linked Devices > Link a Device`)
        console.log(`3. Tap "Link with phone number instead"`)
        console.log(`4. Enter this code: ${code}`)
        console.log(`========================================\n`)
      } catch (e) {
        console.log('❌ Failed to get code. Restart server and try again.')
        console.log(e.message)
      }
    }, 3000)
  }

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update
    if (connection === 'open') console.log('✅ BADBOY-XMD CONNECTED!')
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
      if (shouldReconnect) start()
      else console.log('Logged out. Delete auth folder and pair again.')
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
