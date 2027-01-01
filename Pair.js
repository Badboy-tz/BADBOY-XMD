import zlib from 'zlib'
import express from 'express'
import fs from 'fs'
import pino from 'pino'
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys'

const app = express()
app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#090909">
<title>BADBOY-XMD | Official</title>
<style>
:root{ --bg:#080808;--surface:#111;--surface2:#171717; --border:#292929;--text:#f7f7f7;--muted:#999; --red:#e50920;--red2:#ff3448;--green:#25d366; }
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:85px}
body{ margin:0;background:var(--bg);color:var(--text); font-family:Inter,Arial,sans-serif;line-height:1.5; }
body.light{ --bg:#f4f4f4;--surface:#fff;--surface2:#eee; --border:#ddd;--text:#151515;--muted:#666; }
a{color:inherit;text-decoration:none}
button,input,select,textarea{font:inherit}
button{cursor:pointer}
.wrap{width:min(1150px,calc(100% - 36px));margin:auto}
section{padding:65px 0;scroll-margin-top:70px}
svg{width:23px;height:23px;fill:none;stroke:currentColor; stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
header{ position:sticky;top:0;z-index:50; background:#090909ed;backdrop-filter:blur(15px); border-bottom:1px solid #292929; }
.nav{height:70px;display:flex;align-items:center;justify-content:space-between;gap:20px}
.logo{font-size:26px;font-weight:950;letter-spacing:-1.5px;font-style:italic}
.logo span{color:var(--red)}
.navlinks{display:flex;gap:23px;font-size:13px;font-weight:750;color:#ccc}
.navlinks a:hover{color:#ff3448}
.navright{display:flex;gap:9px}
.iconbtn{ width:41px;height:41px;border-radius:12px; display:grid;place-items:center;background:#171717; color:white;border:1px solid #333; }
.iconbtn:hover{border-color:var(--red);color:var(--red)}
.menu{display:none}
.mobile{ display:none;position:absolute;top:70px;left:0;right:0; background:#0b0b0b;border-bottom:1px solid #333; padding:20px;flex-direction:column;gap:17px;color:white; }
.mobile.show{display:flex}
.hero{padding:0;background:#050505}
.hero-picture{ display:block;width:100%;height:auto;max-height:850px; object-fit:contain;object-position:center;background:#050505; }
.hero-content{ text-align:center;padding:35px 18px 55px; background:radial-gradient(ellipse at center,#30070c 0%,#080808 70%); }
.hero-content h1{ font-size:clamp(36px,7vw,70px);line-height:1.05; margin:0;font-weight:1000;letter-spacing:-3px;font-style:italic; }
.hero-content h1 span{color:var(--red)}
.hero-content p{max-width:650px;margin:16px auto 25px;color:#aaa}
.actions{display:flex;justify-content:center;gap:12px;flex-wrap:wrap}
.btn{ display:inline-flex;align-items:center;justify-content:center;gap:9px; padding:13px 20px;border:1px solid var(--red); border-radius:11px;background:var(--red);color:white; font-size:13px;font-weight:850;transition:.2s; }
.btn:hover{background:#bd0015;transform:translateY(-2px)}
.btn.outline{background:transparent;color:var(--text);border-color:#555}
.btn.outline:hover{border-color:var(--red);color:var(--red)}
.heading{text-align:center;margin:0 auto 32px;max-width:680px}
.eyebrow{font-size:11px;color:var(--red);font-weight:900;letter-spacing:3px}
.heading h2{font-size:clamp(28px,4.5vw,42px);margin:8px 0}
.heading h2 span{color:var(--red)}
.heading p{color:var(--muted);font-size:14px;margin:0}
.panel{background:var(--surface);border:1px solid var(--border);border-radius:18px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:13px}
.stat{padding:20px;background:var(--surface);border:1px solid var(--border);border-radius:15px}
.stat-head{display:flex;justify-content:space-between;color:var(--muted);font-size:13px}
.stat-head svg{color:var(--red)}
.stat-value{font-size:25px;font-weight:950;margin-top:13px}
.stat-desc{font-size:12px;color:var(--muted)}
.notice{padding:15px 17px;margin-top:13px;color:var(--muted);font-size:13px}
.dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#25d366;margin-right:7px}
.pair{padding:clamp(18px,4vw,35px)}
.phone{display:grid;grid-template-columns:145px 1fr;gap:10px}
.field{ width:100%;min-height:54px;border:1px solid var(--border); border-radius:11px;background:var(--bg);color:var(--text); padding:0 13px;outline:none; }
.field:focus{border-color:var(--red)}
.pair-button{ width:100%;height:56px;margin-top:12px;border:0;border-radius:11px; background:var(--red);color:white;font-weight:900;letter-spacing:.5px; }
.pair-button:disabled{opacity:.5}
.code-panel{ background:#08130b;border:1px solid #1d713a;color:white; padding:19px;border-radius:14px;margin-top:15px; }
.code-top{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
.code{font-size:clamp(27px,5vw,40px);font-weight:950;letter-spacing:4px;color:#6bff9d}
.copy{background:#12331e;color:white;border:1px solid #237d40;border-radius:9px;padding:10px 15px}
.pair-status{font-size:12px;color:#aaa;margin-top:12px}
.guide{padding:21px;margin-top:14px}
.guide h3{margin-top:0}
.steps{display:grid;gap:12px}
.step{display:flex;gap:12px;align-items:center;color:var(--muted);font-size:14px}
.step b{ width:27px;height:27px;border-radius:50%;display:grid; place-items:center;background:var(--red);color:white;flex:none; }
.features{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.feature{padding:24px;transition:.2s}
.feature:hover{transform:translateY(-4px);border-color:var(--red)}
.feature-icon{ width:49px;height:49px;border-radius:13px; display:grid;place-items:center;color:#ff4052; background:#260b0e;margin-bottom:17px; }
.feature h3{font-size:17px;margin:0 0 8px}
.feature p{font-size:13px;color:var(--muted);margin:0;line-height:1.7}
.download-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.download-card{padding:23px;display:flex;align-items:flex-start;gap:16px}
.download-card h3{margin:0 0 7px}
.download-card p{margin:0 0 14px;color:var(--muted);font-size:13px}
.big-icon{ width:48px;height:48px;display:grid;place-items:center; flex:none;background:#270a0e;color:#ff4354;border-radius:13px; }
.checks{display:grid;gap:8px;color:var(--muted);font-size:13px}
.checks span:before{content:"✓";color:#25d366;font-weight:bold;margin-right:9px}
.hosting-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:13px}
.host{ padding:20px 15px;background:var(--surface);border:1px solid var(--border); border-radius:15px;display:flex;flex-direction:column;gap:10px; transition:.2s; }
.host:hover{border-color:var(--red);transform:translateY(-3px)}
.host-top{display:flex;justify-content:space-between;align-items:center}
.host-logo{ width:43px;height:43px;border-radius:12px; background:#242424;color:white;display:grid;place-items:center; font-size:19px;font-weight:950; }
.host h3{margin:0;font-size:17px}
.host p{margin:0;color:var(--muted);font-size:12px}
.host-link{font-size:12px;color:var(--red);font-weight:850;margin-top:5px}
.install{ position:relative;background:#080808;color:#eee;border:1px solid #333; border-radius:15px;padding:22px;overflow:auto; font:13px/2 monospace;white-space:pre; }
.install button{ position:sticky;float:right;top:8px; background:#241013;color:white;border:1px solid #77303b; padding:8px 12px;border-radius:8px; }
.support-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.support-box{padding:23px}
.support-box h3{margin-top:0}
.support-box p{font-size:13px;color:var(--muted)}
.help-item{padding:13px;border:1px solid var(--border);border-radius:11px;margin-top:10px}
.help-item b{font-size:13px;display:block}
.help-item span{font-size:12px;color:var(--muted)}
.support-form{display:grid;gap:11px}
.support-form input,.support-form textarea{ padding:13px;border-radius:10px;border:1px solid var(--border); background:var(--bg);color:var(--text);width:100%; }
.support-form textarea{min-height:110px;resize:vertical}
.updates{display:grid;gap:12px;max-width:800px;margin:auto}
.update{padding:18px;display:flex;gap:15px;align-items:flex-start}
.update-icon{ width:43px;height:43px;flex:none;display:grid;place-items:center; border-radius:12px;background:#290b0e;color:#ff4354; }
.update h3{margin:0 0 5px;font-size:15px}
.update p{margin:0;color:var(--muted);font-size:13px}
.tag{display:inline-block;margin-top:9px;color:#ff6574;font-size:10px;font-weight:900;letter-spacing:1px}
.faqs{max-width:820px;margin:auto;display:grid;gap:10px}
details{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:17px}
summary{cursor:pointer;font-weight:800;font-size:14px;list-style:none}
summary:after{content:"+";float:right;color:var(--red);font-size:20px}
details[open] summary:after{content:"−"}
details p{font-size:13px;line-height:1.7;color:var(--muted);margin-bottom:0}
footer{background:#050505;border-top:1px solid #292929;color:white;text-align:center;padding:32px 15px}
.footer-logo{font-size:27px;font-weight:950;font-style:italic}
.footer-logo span{color:var(--red)}
.footer-links{display:flex;justify-content:center;gap:19px;flex-wrap:wrap;margin:18px 0;font-size:12px;color:#aaa}
.footer-links a:hover{color:var(--red)}
.footer-note{font-size:11px;color:#777}
.backdrop{ display:none;position:fixed;inset:0;z-index:100; background:#000b;align-items:center;justify-content:center;padding:18px; }
.backdrop.show{display:flex}
.modal{width:min(420px,100%);background:#111;color:white;border:1px solid #393939;border-radius:17px;padding:23px}
.modal-head{display:flex;justify-content:space-between;align-items:center}
.modal-head h2{margin:0}
.close{border:0;background:none;color:white;font-size:25px}
.setting{display:flex;align-items:center;justify-content:space-between;padding:15px 0;border-bottom:1px solid #333;gap:10px}
.setting select{padding:9px;background:#080808;color:white;border:1px solid #444;border-radius:8px}
@media(max-width:850px){ .navlinks{gap:12px;font-size:11px} .stats{grid-template-columns:1fr 1fr} .hosting-grid{grid-template-columns:1fr 1fr} .features{grid-template-columns:1fr 1fr} }
@media(max-width:620px){ section{padding:43px 0} .nav{height:64px} .navlinks{display:none} .menu{display:grid} .mobile{top:64px} .hero-content{padding:27px 15px 38px} .hero-content h1{letter-spacing:-2px} .features,.download-grid,.support-grid{grid-template-columns:1fr} .phone{grid-template-columns:105px 1fr} .download-card{padding:19px} }
@media(max-width:360px){ .logo{font-size:21px} .hosting-grid{gap:8px} .host{padding:14px 10px} .stat{padding:14px} }
</style>
</head>
<body>
<header>
 <div class="wrap nav">
  <a href="#home" class="logo">BADBOY-<span>XMD</span></a>
  <nav class="navlinks">
   <a href="#dashboard">Dashboard</a><a href="#pairing">Pairing</a><a href="#features">Features</a><a href="#download">Download</a><a href="#hosting">Deploy</a><a href="#support">Support</a>
  </nav>
  <div class="navright">
   <button class="iconbtn" onclick="openSettings()" aria-label="Settings"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.1h-2.6v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H6.4v-2.6h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.1H15v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.1V14h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>
   <button class="iconbtn menu" id="menuBtn" onclick="toggleMenu()" aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
  </div>
 </div>
 <nav class="mobile" id="mobile"><a href="#dashboard">Dashboard</a><a href="#pairing">Pairing</a><a href="#features">Features</a><a href="#download">Download</a><a href="#hosting">Deployment</a><a href="#support">Support</a><a href="#updates">Updates</a><a href="#faq">FAQ</a></nav>
</header>
<main id="home">
<section class="hero">
 <img class="hero-picture" src="./1000468463-fixed.jpg" alt="BADBOY-XMD official hero artwork">
 <div class="hero-content"><h1>BADBOY-<span>XMD</span></h1><p>One bot. Endless possibilities. Powerful WhatsApp automation, intelligent tools and a new level of control.</p><div class="actions"><a class="btn" href="#pairing">GET STARTED</a><a class="btn outline" href="#features">EXPLORE FEATURES</a></div></div>
</section>
<section class="wrap" id="dashboard">
 <div class="heading"><div class="eyebrow">CONTROL CENTRE</div><h2>BADBOY-XMD <span>DASHBOARD</span></h2><p>Your website overview and quick access to important tools.</p></div>
 <div class="stats">
  <div class="stat"><div class="stat-head">Website status <svg viewBox="0 0 24 24"><path d="M5 12h4l3-8 3 16 3-8h1"/></svg></div><div class="stat-value">ACTIVE</div><div class="stat-desc">Website interface loaded</div></div>
  <div class="stat"><div class="stat-head">Pairing service <svg viewBox="0 0 24 24"><path d="M12 2v20M2 12h20"/></svg></div><div class="stat-value">ONLINE</div><div class="stat-desc">Backend connected</div></div>
  <div class="stat"><div class="stat-head">Website version <svg viewBox="0 0 24 24"><path d="m12 2 8 5v10l-8 5-8-5V7z"/></svg></div><div class="stat-value">2.1</div><div class="stat-desc">Website release</div></div>
  <div class="stat"><div class="stat-head">Local visits <svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></div><div class="stat-value" id="visits">1</div><div class="stat-desc">This browser only</div></div>
 </div>
 <div class="panel notice"><span class="dot"></span>Website is running. WhatsApp pairing is now connected to backend.</div>
</section>
<section class="wrap" id="pairing">
 <div class="panel pair">
  <div class="heading"><div class="eyebrow">CONNECT YOUR ACCOUNT</div><h2>WHATSAPP <span>PAIRING</span></h2><p>Enter your number to request an 8-digit pairing code from your bot backend.</p></div>
  <div class="phone"><select class="field" id="country"><option value="255">🇹🇿 +255</option><option value="254">🇰🇪 +254</option><option value="256">🇺🇬 +256</option><option value="1">🇺🇸 +1</option><option value="44">🇬🇧 +44</option></select><input class="field" id="phone" type="tel" inputmode="numeric" placeholder="Phone number"></div>
  <button class="pair-button" id="pairButton" onclick="requestPairing()">GET PAIRING CODE</button>
  <div class="code-panel"><div class="code-top"><div><div style="font-size:11px;color:#aaa">YOUR PAIRING CODE</div><div class="code" id="pairCode">— — — — — — — —</div></div><button class="copy" onclick="copyCode()">COPY CODE</button></div><div class="pair-status" id="pairStatus">Ready. Enter your number.</div></div>
  <div class="panel guide"><h3>How to link your device</h3><div class="steps"><div class="step"><b>1</b> Open WhatsApp on your phone.</div><div class="step"><b>2</b> Go to Linked Devices → Link a Device.</div><div class="step"><b>3</b> Choose the phone-number option and enter your code.</div></div></div>
 </div>
</section>
<section class="wrap" id="features">
 <div class="heading"><div class="eyebrow">POWERFUL TOOLS</div><h2>EXPLORE <span>FEATURES</span></h2><p>Everything gathered into one WhatsApp bot experience.</p></div>
 <div class="features">
  <article class="panel feature"><div class="feature-icon"><svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6M17 11h6"/></svg></div><h3>Group Management</h3><p>Welcome messages, anti-link protection, moderation, tag-all and group utilities.</p></article>
  <article class="panel feature"><div class="feature-icon"><svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9M12 7v5l3 2M19 2v6M16 5h6"/></svg></div><h3>AI Assistant</h3><p>Chat with an AI assistant, get answers and use smart conversation tools.</p></article>
  <article class="panel feature"><div class="feature-icon"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg></div><h3>Stickers & Media</h3><p>Create stickers and use supported image, video and audio utilities.</p></article>
  <article class="panel feature"><div class="feature-icon"><svg viewBox="0 0 24 24"><path d="M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11z"/></svg></div><h3>Status Tools</h3><p>Helpful WhatsApp status utilities and status-related features.</p></article>
  <article class="panel feature"><div class="feature-icon"><svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13M9 10l12-2"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></div><h3>Music & Audio</h3><p>Audio search and supported music utilities through configured providers.</p></article>
  <article class="panel feature"><div class="feature-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.4-1.8 1.8-1.5-1.5a7 7 0 0 1-2.1.9V20h-3v-2.3a7 7 0 0 1-2.1-.9L9 18.3l-1.8-1.8 1.5-1.5a7 7 0 0 1-.9-2.1H5v-3h2.8a7 7 0 0 1 .9-2.1L7.2 6.3 9 4.5l1.5 1.5a7 7 0 0 1 2.1-.9V2.8h3v2.3a7 7 0 0 1 2.1.9l1.5-1.5L21 6.3l-1.5 1.5a7 7 0 0 1 .9 2.1H23v3h-2.6a7 7 0 0 1-1 2.1z"/></svg></div><h3>Bot Controls</h3><p>Configure bot settings, commands and owner-only administration tools.</p></article>
 </div>
</section>
<section class="wrap" id="download">
 <div class="heading"><div class="eyebrow">GET THE BOT</div><h2>DOWNLOAD <span>BADBOY-XMD</span></h2><p>Get the project files and keep your bot up to date.</p></div>
 <div class="download-grid">
  <div class="panel download-card"><div class="big-icon"><svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg></div><div><h3>Project Download</h3><p>Get the latest project files from your official repository.</p><a class="btn" href="https://github.com/Badboy-tz/BADBOY-XMD" target="_blank" rel="noopener">OPEN GITHUB</a></div></div>
  <div class="panel download-card"><div class="big-icon"><svg viewBox="0 0 24 24"><path d="m12 3 2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z"/></svg></div><div><h3>Why BADBOY-XMD?</h3><div class="checks"><span>Fast & reliable</span><span>Powerful features</span><span>User friendly</span><span>Always updated</span></div></div></div>
 </div>
</section>
<section class="wrap" id="hosting">
 <div class="heading"><div class="eyebrow">HOST YOUR BOT</div><h2>DEPLOYMENT <span>PLATFORMS</span></h2><p>Choose a hosting provider for your BADBOY-XMD bot backend.</p></div>
 <div class="hosting-grid">
  <a class="host" href="https://railway.app/" target="_blank" rel="noopener"><div class="host-top"><div class="host-logo">R</div><svg viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg></div><h3>Railway</h3><p>Deploy and manage your bot in the cloud.</p><span class="host-link">VISIT RAILWAY ↗</span></a>
  <a class="host" href="https://render.com/" target="_blank" rel="noopener"><div class="host-top"><div class="host-logo">Re</div><svg viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg></div><h3>Render</h3><p>Cloud hosting for web services and applications.</p><span class="host-link">VISIT RENDER ↗</span></a>
  <a class="host" href="https://www.heroku.com/" target="_blank" rel="noopener"><div class="host-top"><div class="host-logo">H</div><svg viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg></div><h3>Heroku</h3><p>Deploy applications using a managed platform.</p><span class="host-link">VISIT HEROKU ↗</span></a>
  <a class="host" href="https://katabump.com/" target="_blank" rel="noopener"><div class="host-top"><div class="host-logo">K</div><svg viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg></div><h3>KataBump</h3><p>Bot hosting and deployment platform.</p><span class="host-link">VISIT KATABUMP ↗</span></a>
 </div>
</section>
<section class="wrap" id="installation">
 <div class="heading"><div class="eyebrow">MANUAL SETUP</div><h2>INSTALLATION <span>GUIDE</span></h2><p>Example commands for a Node.js bot repository.</p></div>
 <div class="install"><button onclick="copyInstall()">COPY COMMANDS</button><code id="commands">git clone https://github.com/Badboy-tz/BADBOY-XMD.git
cd BADBOY-XMD
npm install
npm start</code></div>
</section>
<section class="wrap" id="support">
 <div class="heading"><div class="eyebrow">HELP CENTRE</div><h2>SUPPORT <span>CENTRE</span></h2><p>Get help with installation, pairing and bot setup.</p></div>
 <div class="support-grid">
  <div class="panel support-box"><h3>Common support topics</h3><div class="help-item"><b>Pairing problems</b><span>Check that your bot backend and pairing API are running.</span></div><div class="help-item"><b>Installation help</b><span>Check your repository, Node.js version and hosting logs.</span></div><div class="help-item"><b>Bot commands</b><span>Available commands depend on the bot version installed.</span></div><div class="help-item"><b>Deployment help</b><span>Check your hosting service logs and environment variables.</span></div></div>
  <div class="panel support-box"><h3>Contact support</h3><p>Prepare a message to send to the project support email.</p><form class="support-form" onsubmit="sendSupport(event)"><input id="supportName" placeholder="Your name" required><input id="supportEmail" type="email" placeholder="Your email (optional)"><textarea id="supportMessage" placeholder="Describe your problem..." required></textarea><button class="btn" type="submit">PREPARE SUPPORT MESSAGE</button></form><p id="supportStatus"></p></div>
 </div>
</section>
<section class="wrap" id="updates">
 <div class="heading"><div class="eyebrow">PROJECT NEWS</div><h2>LATEST <span>UPDATES</span></h2><p>Website improvements and project information.</p></div>
 <div class="updates">
  <div class="panel update"><div class="update-icon"><svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg></div><div><h3>Premium website redesign</h3><p>Updated interface, responsive layout, improved artwork display and refined navigation.</p><span class="tag">WEBSITE UPDATE</span></div></div>
  <div class="panel update"><div class="update-icon"><svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18"/></svg></div><div><h3>Deployment shortcuts</h3><p>Direct links to Railway, Render, Heroku and KataBump hosting platforms.</p><span class="tag">HOSTING</span></div></div>
  <div class="panel update"><div class="update-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div><div><h3>Dashboard and settings</h3><p>Added website overview, theme options and language settings.</p><span class="tag">NEW FEATURES</span></div></div>
 </div>
</section>
<section class="wrap" id="faq">
 <div class="heading"><div class="eyebrow">HELP CENTRE</div><h2>FREQUENTLY ASKED <span>QUESTIONS</span></h2><p>Quick answers to common questions.</p></div>
 <div class="faqs">
  <details><summary>What is BADBOY-XMD?</summary><p>BADBOY-XMD is a WhatsApp bot project with group management, AI, media, status and other utilities.</p></details>
  <details><summary>How do I link my WhatsApp account?</summary><p>Enter your number, request a code, then open WhatsApp → Linked Devices → Link a Device and choose the phone-number option.</p></details>
  <details><summary>Why is the pairing code not appearing?</summary><p>Check that your backend is running and you entered a valid number with country code.</p></details>
  <details><summary>Where do I add my session?</summary><p>Session is sent to your WhatsApp after linking. Keep it private, never publish it.</p></details>
  <details><summary>Can I use it on mobile?</summary><p>Yes. This website is responsive and works on phones, tablets and desktop.</p></details>
 </div>
</section>
</main>
<footer><div class="footer-logo">BADBOY-<span>XMD</span></div><div style="font-size:10px;letter-spacing:3px;color:#999;margin-top:5px">ONE BOT. ENDLESS POSSIBILITIES.</div><div class="footer-links"><a href="#dashboard">Dashboard</a><a href="#pairing">Pairing</a><a href="#features">Features</a><a href="#hosting">Deploy</a><a href="#support">Support</a><a href="#faq">FAQ</a></div><div class="footer-note">Use responsibly and follow WhatsApp's terms and applicable laws.</div></footer>
<div class="backdrop" id="settings"><div class="modal"><div class="modal-head"><h2>Settings</h2><button class="close" onclick="closeSettings()">×</button></div><div class="setting"><span>Language</span><select id="language" onchange="setLanguage(this.value)"><option value="en">English</option><option value="sw">Kiswahili</option></select></div><div class="setting"><span>Theme</span><select id="theme" onchange="setTheme(this.value)"><option value="dark">Dark</option><option value="light">Light</option></select></div><button class="btn" style="width:100%;margin-top:20px" onclick="closeSettings()">SAVE SETTINGS</button></div></div>
<script>
const PAIR_API_URL = "/pair";
const SUPPORT_EMAIL = "";
const el=id=>document.getElementById(id);
function toggleMenu(){el("mobile").classList.toggle("show")}
document.querySelectorAll(".mobile a").forEach(a=>{ a.addEventListener("click",()=>el("mobile").classList.remove("show")); });
function openSettings(){el("settings").classList.add("show")}
function closeSettings(){el("settings").classList.remove("show")}
el("settings").addEventListener("click",e=>{ if(e.target===el("settings"))closeSettings(); });
function setTheme(value){ document.body.classList.toggle("light",value==="light"); localStorage.setItem("bbx-theme",value); el("theme").value=value; }
setTheme(localStorage.getItem("bbx-theme")||"dark");
function setLanguage(value){ localStorage.setItem("bbx-language",value); el("language").value=value; document.documentElement.lang=value; }
setLanguage(localStorage.getItem("bbx-language")||"en");
try{ let count=Number(localStorage.getItem("bbx-visits")||0)+1; localStorage.setItem("bbx-visits",count); el("visits").textContent=count.toLocaleString(); }catch(e){el("visits").textContent="—"}
async function copyText(text){ if(navigator.clipboard && window.isSecureContext){ await navigator.clipboard.writeText(text); return; } const area=document.createElement("textarea"); area.value=text; area.style.position="fixed"; area.style.opacity="0"; document.body.appendChild(area); area.select(); const ok=document.execCommand("copy"); area.remove(); if(!ok)throw new Error("Copy unavailable"); }
function status(message,color="#aaa"){ el("pairStatus").textContent=message; el("pairStatus").style.color=color; }
async function requestPairing(){
 const number=el("phone").value.replace(/\\D/g,"").replace(/^0+/,"");
 if(number.length<7||number.length>13){ status("Please enter a valid phone number.","#ff6978"); return; }
 const button=el("pairButton"); button.disabled=true; button.textContent="REQUESTING..."; el("pairCode").textContent="— — — — — — — —";
 try{
  const fullNumber = el("country").value + number;
  const response = await fetch("/pair?number=" + fullNumber);
  const data = await response.json();
  if(data.error) throw new Error(data.error);
  const code=String(data.code||"").replace(/\\D/g,"");
  if(code.length!==8) throw new Error("Backend did not return a valid 8-digit code");
  el("pairCode").textContent=code.slice(0,4)+" "+code.slice(4);
  status("Pairing code received. Enter it in WhatsApp Linked Devices.","#6bff9d");
 }catch(error){ status(error.message,"#ff6978"); }
 finally{ button.disabled=false; button.textContent="GET PAIRING CODE"; }
}
async function copyCode(){ const code=el("pairCode").textContent.replace(/\\s/g,""); if(!/^\\d{8}$/.test(code)){ status("There is no valid pairing code to copy.","#ff6978"); return; } try{await copyText(code);status("Pairing code copied.","#6bff9d")} catch(e){status("Unable to copy. Select the code manually.","#ff6978")} }
async function copyInstall(){ try{await copyText(el("commands").innerText);alert("Commands copied")} catch(e){alert("Please select and copy the commands")} }
function sendSupport(event){ event.preventDefault(); if(!SUPPORT_EMAIL){ el("supportStatus").textContent="Support email has not been configured by the website owner."; return; } const name=el("supportName").value.trim(); const email=el("supportEmail").value.trim(); const message=el("supportMessage").value.trim(); const subject=encodeURIComponent("BADBOY-XMD Support"); const body=encodeURIComponent("Name: "+name+"\\nEmail: "+email+"\\n\\n"+message); location.href="mailto:"+SUPPORT_EMAIL+"?subject="+subject+"&body="+body; }
</script>
</body>
</html>`)
})

app.get('/pair', async (req, res) => {
  const number = (req.query.number || '').replace(/\D/g, '')
  if (!number) return res.json({ error: 'Weka namba ya WhatsApp.' })
  const folder = './pair-' + number
  fs.rmSync(folder, { recursive: true, force: true })
  let sent = false

  async function startPair() {
    const { state, saveCreds } = await useMultiFileAuthState(folder)
    const sock = makeWASocket({
      auth: state,
      logger: pino({ level: 'silent' }),
      browser: ['Ubuntu', 'Chrome', '20.0.04']
    })
    sock.ev.on('creds.update', saveCreds)

    if (!sock.authState.creds.registered && !sent) {
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(number)
          sent = true
          if (!res.headersSent) res.json({ code })
        } catch (e) {
          console.log(e)
          if (!res.headersSent) res.json({ error: 'Imeshindikana, jaribu tena.' })
        }
      }, 3000)
    }

    sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
      console.log('CONNECTION:', connection, lastDisconnect?.error?.output?.statusCode)
      if (connection === 'open') {
        await new Promise(r => setTimeout(r, 3000))
        try {
          const files = { 'creds.json': fs.readFileSync(folder + '/creds.json', 'utf8') }
          const id = 'BADBOY-XMD~' + zlib.gzipSync(JSON.stringify(files)).toString('base64')
          await sock.sendMessage(number + '@s.whatsapp.net', { text: id })
        } catch (e) { console.log(e) }
        setTimeout(() => { sock.end(); fs.rmSync(folder, { recursive: true, force: true }) }, 2000)
      }
      if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) startPair()
    })
  }

  startPair().catch(() => { if (!res.headersSent) res.json({ error: 'Imeshindikana, jaribu tena.' }) })
})

app.listen(process.env.SERVER_PORT || process.env.PORT || 3000, () => console.log('Pairing website is live'))
