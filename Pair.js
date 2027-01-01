const {default:makeWASocket,useMultiFileAuthState,delay}=require('@whiskeysockets/baileys');
const fs=require('fs');
const pino=require('pino');

async function pair(number,res){
  number=number.replace(/\D/g,'');
  const folder='./temp/'+number;
  fs.mkdirSync(folder,{recursive:true});
  const {state,saveCreds}=await useMultiFileAuthState(folder);
  const sock=makeWASocket({auth:state,logger:pino({level:'silent'}),printQRInTerminal:false,browser:['BADBOY XMD','Chrome','1.0.0']});
  sock.ev.on('creds.update',saveCreds);

  if(!sock.authState.creds.registered){
    await delay(2000);
    const code=await sock.requestPairingCode(number);
    if(!res.headersSent)res.json({code});
  }

  sock.ev.on('connection.update',async({connection})=>{
    if(connection==='open'){
      await delay(3000);
      const creds=fs.readFileSync(folder+'/creds.json');
      const sessionId='BADBOY-XMD~'+Buffer.from(creds).toString('base64');
      await sock.sendMessage(number+'@s.whatsapp.net',{text:`✅ *BADBOY XMD Paired*\n\nYour Session ID:\n\n${sessionId}\n\nPut it in your bot. Don't share it.`});
      await delay(1000);
      sock.ws.close();
      fs.rmSync(folder,{recursive:true,force:true});
    }
  });
}
module.exports=pair;
