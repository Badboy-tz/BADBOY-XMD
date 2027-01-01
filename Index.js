
const {default:makeWASocket,useMultiFileAuthState,DisconnectReason}=require('@whiskeysockets/baileys');
const fs=require('fs');
const pino=require('pino');

const BOT='BADBOY-XMD';
const PREFIX='.';
const OWNER=(process.env.OWNER_NUMBER||'').replace(/\D/g,'');
const startTime=Date.now();
let antilink={};

// JOIN WITH PAIRING SITE
if(process.env.SESSION_ID){
  const data=process.env.SESSION_ID.split('~')[1];
  if(data){
    fs.mkdirSync('session',{recursive:true});
    fs.writeFileSync('session/creds.json',Buffer.from(data,'base64'));
    console.log('Session ID loaded from pairing site');
  }
}

const pick=a=>a[Math.floor(Math.random()*a.length)];

async function start(){
  const {state,saveCreds}=await useMultiFileAuthState('session');
  const sock=makeWASocket({auth:state,logger:pino({level:'silent'}),browser:[BOT,'Chrome','1.0.0']});

  sock.ev.on('creds.update',saveCreds);
  sock.ev.on('connection.update',({connection,lastDisconnect})=>{
    if(connection==='open')console.log(BOT+' ONLINE 🥷');
    if(connection==='close' && lastDisconnect?.error?.output?.statusCode!==DisconnectReason.loggedOut)start();
  });

  sock.ev.on('messages.upsert',async({messages})=>{
    const m=messages[0];
    if(!m.message)return;
    const from=m.key.remoteJid;
    const sender=(m.key.participant||from).split('@')[0];
    const text=m.message.conversation||m.message.extendedTextMessage?.text||'';
    const reply=t=>sock.sendMessage(from,{text:t},{quoted:m});

    if(antilink[from] && /chat\.whatsapp\.com/i.test(text) && !m.key.fromMe)
      return sock.sendMessage(from,{delete:m.key});

    if(!text.startsWith(PREFIX))return;
    const [cmd,...args]=text.slice(1).trim().split(/\s+/);
    const q=args.join(' ');

    switch(cmd.toLowerCase()){
      case 'menu':return reply(`┏▣ ◈ *${BOT}* ◈\n┃ *ᴏᴡɴᴇʀ* : ${OWNER||'Not Set'}\n┃ *ᴘʀᴇғɪx* : [ . ]\n┃ *ᴍᴏᴅᴇ* : Private\n┗▣\n\n┏▣ *MAIN*\n│➽ ping\n│➽ alive\n│➽ owner\n│➽ runtime\n┗▣\n\n┏▣ *FUN*\n│➽ joke\n│➽ quote\n│➽ fact\n│➽ truth\n│➽ dare\n│➽ ship\n┗▣\n\n┏▣ *GROUP*\n│➽ tagall\n│➽ hidetag\n│➽ antilink on/off\n┗▣\n\n┏▣ *TOOLS*\n│➽ calculate\n│➽ dice\n│➽ flipcoin\n┗▣`);
      case 'ping':return reply('🏓 Pong! '+BOT);
      case 'alive':return reply('✅ '+BOT+' is alive 🥷');
      case 'owner':return reply('👑 Owner: wa.me/'+OWNER);
      case 'runtime':return reply('⏱️ '+Math.floor((Date.now()-startTime)/60000)+' minutes');
      case 'joke':return reply(pick(['Why did phone go to school? To improve its cell-f 😂','My computer needed a break, now it sends KitKat ads 😂']));
      case 'quote':return reply(pick(['Stay silent, let success talk 🥷','No pain, no gain.','Discipline beats motivation.']));
      case 'fact':return reply(pick(['Octopus has 3 hearts.','Honey never spoils.']));
      case 'truth':return reply(pick(['Who was your first crush?','Your biggest secret?']));
      case 'dare':return reply(pick(['Send voice note singing 😂','Change DP for 1 hour']));
      case 'ship':return reply('❤️ Ship: '+Math.floor(Math.random()*101)+'%');
      case 'dice':return reply('🎲 '+(Math.floor(Math.random()*6)+1));
      case 'flipcoin':return reply(pick(['🪙 Heads','🪙 Tails']));
      case 'calculate':try{return reply('🧮 '+eval(q.replace(/[^0-9+\-*/(). ]/g,'')))}catch{return reply('Use .calculate 5+5')}
      case 'antilink':antilink[from]=q==='on';return reply('Antilink '+(antilink[from]?'ON ✅':'OFF ❌'));
      case 'tagall':case 'hidetag':{
        if(!from.endsWith('@g.us'))return reply('Group only');
        const meta=await sock.groupMetadata(from);
        const mentions=meta.participants.map(p=>p.id);
        return sock.sendMessage(from,{text:cmd==='tagall'?mentions.map(x=>'@'+x.split('@')[0]).join(' '):(q||'🥷'),mentions});
      }
      default:return reply('❌ Unknown. Type .menu');
    }
  });
}
start();
