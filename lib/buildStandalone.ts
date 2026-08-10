import { Draft, esc, jsonLit } from './card';
import { VIBES } from './stocks';

/**
 * A complete, self-contained HTML card: every screen, the photo inlined as a
 * data URL, the scratch-off. No network, no Dearly. They keep it forever.
 */
export function buildStandalone(d: Draft): string {
  const v = VIBES[d.theme] || VIBES.sunset;
  const e = esc;
  const photo = d.photo && d.photo.indexOf('data:image/') === 0 ? d.photo : '';
  const SC = 'scr' + 'ipt';
  const hasHidden = !!(d.hidden || '').trim();
  const L: string[] = [];

  L.push('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">');
  L.push('<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
  L.push('<meta name="theme-color" content="' + v.bg + '">');
  L.push('<title>' + e(d.title) + '</title>');
  L.push('<meta property="og:title" content="' + e(d.title) + '"><meta property="og:description" content="' + e(d.teaser) + '">');
  L.push('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>');
  L.push('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">');
  L.push('<style>');
  L.push(':root{--bg:' + v.bg + ';--surface:' + v.surface + ';--tint:' + v.tint + ';--ink:' + v.ink + ';--soft:' + v.soft + ';--accent:' + v.accent + ';--accent2:' + v.accent2 + ';--onAccent:' + v.onAccent + ';--env:' + v.env + ';--flap:' + v.envFlap + ';--front:' + v.envFront + ';--shade:' + v.shade + '}');
  L.push('*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:var(--bg);color:var(--ink);font-family:"Plus Jakarta Sans",system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}');
  L.push('h2,h3{font-family:"Bricolage Grotesque",system-ui,sans-serif;font-weight:800;margin:0;letter-spacing:-.03em;line-height:1}');
  L.push('.blob{position:fixed;border-radius:50%;filter:blur(70px);opacity:.5;pointer-events:none;z-index:0;animation:floaty 18s ease-in-out infinite}');
  L.push('.b1{width:56vw;height:56vw;left:-14vw;top:-12vw;background:' + v.b1 + '}');
  L.push('.b2{width:48vw;height:48vw;right:-12vw;top:22vh;background:' + v.b2 + ';animation-delay:-6s}');
  L.push('.b3{width:44vw;height:44vw;left:8vw;bottom:-14vw;background:' + v.b3 + ';animation-delay:-12s}');
  L.push('.wrap{position:relative;z-index:2;height:100dvh;max-width:440px;margin:0 auto;display:flex;flex-direction:column}');
  L.push('.ticks{flex:none;display:flex;gap:5px;padding:20px 26px 0}');
  L.push('.ticks i{flex:1;height:5px;border-radius:99px;background:var(--ink);opacity:.14;transition:all .3s}');
  L.push('.ticks i.on{background:var(--accent);opacity:1}');
  L.push('.stage{flex:1;display:flex;align-items:center;justify-content:center;padding:16px 24px 34px;-webkit-tap-highlight-color:transparent}');
  L.push('.sheet{display:none;flex-direction:column;align-items:center;gap:20px;width:100%}.sheet.on{display:flex}');
  L.push('.plate{width:min(340px,86vw);background:var(--surface);border-radius:30px;padding:32px 26px;box-shadow:0 22px 44px -18px var(--shade);display:flex;flex-direction:column;gap:14px}');
  L.push('.tall{min-height:min(430px,54dvh);justify-content:center}');
  L.push('.pill{align-self:flex-start;font-size:13px;font-weight:700;padding:7px 14px;border-radius:99px;background:var(--accent);color:var(--onAccent)}');
  L.push('.hint{font-size:13px;font-weight:600;color:var(--soft);min-height:16px}');
  L.push('.btn{font-family:"Bricolage Grotesque",system-ui,sans-serif;font-weight:800;font-size:17px;padding:15px 32px;min-height:52px;border:none;border-radius:99px;background:var(--accent);color:var(--onAccent);cursor:pointer;box-shadow:0 10px 22px -10px var(--accent)}');
  L.push('.env{position:relative;width:268px;height:176px;perspective:900px}');
  L.push('.env>div{position:absolute;inset:0;transform-style:preserve-3d}');
  L.push('.env b{position:absolute;inset:0;background:var(--env);border-radius:20px;box-shadow:0 18px 36px -16px var(--shade)}');
  L.push('.env .sh{position:absolute;inset:0}');
  L.push('.env .sh i{position:absolute;top:16px;left:18px;width:232px;height:144px;background:var(--surface);border-radius:14px}');
  L.push('.env .fr{position:absolute;inset:0;background:var(--front);clip-path:polygon(0 0,50% 46%,100% 0,100% 100%,0 100%);border-radius:20px}');
  L.push('.env .fl{position:absolute;top:0;left:0;width:100%;height:88px;transform-origin:top center;transform-style:preserve-3d}');
  L.push('.env .fl i{position:absolute;inset:0;background:var(--flap);clip-path:polygon(0 0,100% 0,50% 100%);border-radius:20px 20px 0 0}');
  L.push('.shot{position:relative;width:100%;aspect-ratio:1/1;border-radius:20px;overflow:hidden;background:var(--tint)}');
  L.push('.shot img{width:100%;height:100%;object-fit:cover;display:block}');
  L.push('.panel{position:relative;width:100%;max-width:262px;height:154px;border-radius:20px;overflow:hidden;align-self:center}');
  L.push('.panel .txt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:18px;text-align:center;background:var(--tint);opacity:0;transition:opacity .4s}');
  L.push('.panel .txt.on{opacity:1}');
  L.push('.panel canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:pointer;transition:opacity .46s}');
  L.push('@keyframes floaty{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(4%,-6%) scale(1.08)}66%{transform:translate(-5%,4%) scale(.95)}}');
  L.push('@keyframes cIn{0%{transform:translateY(56dvh) rotate(9deg) scale(.9);opacity:0}46%{opacity:1}72%{transform:translateY(-14px) rotate(-2deg) scale(1.03)}100%{transform:none;opacity:1}}');
  L.push('@keyframes cOut{0%{transform:none;opacity:1}22%{transform:translateY(-16px) rotate(-1deg)}100%{transform:translate(-10%,-62dvh) rotate(-12deg) scale(.88);opacity:0}}');
  L.push('@keyframes flap{to{transform:rotateX(-168deg)}}@keyframes lift{to{transform:translateY(30px) scale(.94);opacity:0}}');
  L.push('@keyframes slip{to{transform:translateY(-124px) rotate(-2deg)}}@keyframes gone{to{opacity:0}}');
  L.push('@keyframes up{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:none}}');
  L.push('@keyframes car{0%,49%{opacity:1}50%,100%{opacity:0}}');
  L.push('.in{animation:cIn .7s cubic-bezier(.2,.9,.28,1) both}.out{animation:cOut .4s cubic-bezier(.4,0,.7,.35) forwards}');
  L.push('.car{display:inline-block;width:10px;height:19px;margin-left:3px;border-radius:3px;background:var(--accent);animation:car .8s steps(1) infinite}');
  L.push('.late{animation:up .6s 1.5s both}');
  L.push('@media (prefers-reduced-motion:reduce){*{animation-duration:1ms !important;animation-delay:0ms !important;transition-duration:1ms !important}}');
  L.push('</style></head><body>');
  L.push('<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>');
  L.push('<div class="wrap"><div class="ticks" id="tk"></div><div class="stage" id="stage">');

  L.push('<div class="sheet on" data-t="envelope"><div id="envbox" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:26px">');
  L.push('<div id="envlift"><div class="env"><div><b></b><div class="sh" id="sh"><i></i></div><div class="fr"></div><div class="fl" id="fl"><i></i></div></div></div></div>');
  L.push('<p style="margin:0;max-width:22ch;font-family:\'Bricolage Grotesque\',system-ui,sans-serif;font-weight:800;font-size:29px;line-height:1.08;letter-spacing:-.03em">' + e(d.teaser) + '</p>');
  L.push('<button class="btn" id="seal">Open it</button></div></div>');

  L.push('<div class="sheet" data-t="cover"><div class="plate tall">');
  if ((d.recipient || '').trim()) L.push('<span class="pill">for ' + e(d.recipient) + '</span>');
  L.push('<h2 style="font-size:46px;line-height:.96;letter-spacing:-.04em">' + e(d.title) + '</h2>');
  if ((d.subtitle || '').trim()) L.push('<p style="margin:0;font-size:17px;line-height:1.5;font-weight:600;color:var(--soft)">' + e(d.subtitle) + '</p>');
  L.push('</div><span class="hint late">tap to keep going</span></div>');

  if ((d.message || '').trim()) {
    L.push('<div class="sheet" data-t="message"><div class="plate tall">');
    L.push('<p style="margin:0;font-size:19px;line-height:1.6;font-weight:500"><span id="tw"></span><i class="car" id="cr"></i></p>');
    L.push('</div><span class="hint" id="mh">tap to skip</span></div>');
  }

  if (photo) {
    L.push('<div class="sheet" data-t="photo"><div class="plate" style="gap:16px">');
    L.push('<div class="shot"><img alt="' + e(d.caption) + '" src="' + photo + '"></div>');
    L.push('<div style="display:flex;flex-direction:column;gap:5px"><span style="font-family:\'Bricolage Grotesque\',system-ui,sans-serif;font-weight:700;font-size:19px;line-height:1.24;letter-spacing:-.02em">' + e(d.caption) + '</span>');
    L.push('<span style="font-size:14px;font-weight:600;color:var(--soft)">' + e(d.meta) + '</span></div>');
    L.push('</div><span class="hint late">tap to keep going</span></div>');
  }

  if (hasHidden) {
    L.push('<div class="sheet" data-t="scratch"><div class="plate tall" style="align-items:center;gap:22px">');
    L.push('<h3 style="font-size:26px;line-height:1.06;text-align:center">' + e(d.prompt) + '</h3>');
    L.push('<div class="panel"><div class="txt" id="hid"><span style="font-family:\'Bricolage Grotesque\',system-ui,sans-serif;font-weight:800;font-size:25px;line-height:1.1;letter-spacing:-.02em">' + e(d.hidden) + '</span></div><canvas id="cv"></canvas></div>');
    L.push('</div><span class="hint" id="sh2"></span></div>');
  }

  L.push('<div class="sheet" data-t="outro"><div class="plate tall" style="align-items:center;text-align:center;gap:18px">');
  L.push('<h2 style="font-size:44px;line-height:.98;letter-spacing:-.04em">that\'s it.<br>keep it.</h2>');
  L.push('<span class="pill" style="align-self:center">made for you, nobody else</span>');
  if ((d.sender || '').trim() || (d.date || '').trim()) {
    L.push('<div style="display:flex;flex-direction:column;align-items:center;gap:4px;margin-top:2px">');
    if ((d.sender || '').trim()) L.push('<span style="font-family:\'Bricolage Grotesque\',system-ui,sans-serif;font-weight:800;font-size:19px;letter-spacing:-.02em;color:var(--accent)">&mdash; ' + e(d.sender) + '</span>');
    if ((d.date || '').trim()) L.push('<span style="font-size:13px;font-weight:600;color:var(--soft)">' + e(d.date) + '</span>');
    L.push('</div>');
  }
  L.push('</div><span class="hint">the end</span></div>');

  L.push('</div></div>');
  L.push('<' + SC + '>');
  L.push('(function(){var MSG=' + jsonLit(d.message) + ',G1="' + v.scratch1 + '",G2="' + v.scratch2 + '";');
  L.push('var S=[].slice.call(document.querySelectorAll(".sheet")),i=0,N=S.length,busy=0,typing=0,revealed=0,tmr;');
  L.push('var RM=window.matchMedia&&window.matchMedia("(prefers-reduced-motion:reduce)").matches;');
  L.push('var tk=document.getElementById("tk");for(var q=0;q<N;q++)tk.appendChild(document.createElement("i"));');
  L.push('function marks(){var t=tk.children;for(var k=0;k<t.length;k++)t[k].className=(k===i?"on":"");}');
  L.push('function typ(){var el=document.getElementById("tw"),cr=document.getElementById("cr"),mh=document.getElementById("mh");');
  L.push('if(RM||!MSG){el.textContent=MSG;cr.style.display="none";mh.textContent="tap to keep going";return;}');
  L.push('var n=0;typing=1;cr.style.display="";mh.textContent="tap to skip";clearTimeout(tmr);');
  L.push('function st(){n++;el.textContent=MSG.slice(0,n);if(n>=MSG.length){typing=0;cr.style.display="none";mh.textContent="tap to keep going";return;}var c=MSG.charAt(n-1),x=MSG.charAt(n);tmr=setTimeout(st,(c==="."||c==="!"||c==="?")&&x===" "?300:30);}tmr=setTimeout(st,380);}');
  L.push('function skip(){clearTimeout(tmr);typing=0;document.getElementById("tw").textContent=MSG;document.getElementById("cr").style.display="none";document.getElementById("mh").textContent="tap to keep going";}');
  L.push('function enter(){var t=S[i].getAttribute("data-t");if(t==="message")typ();if(t==="scratch")scr();marks();}');
  L.push('function go(n){if(busy||n>=N)return;busy=1;var a=S[i],b=S[n];');
  L.push('if(RM){a.className="sheet";b.className="sheet on";i=n;busy=0;enter();return;}');
  L.push('a.className="sheet on out";setTimeout(function(){a.className="sheet";b.className="sheet on in";i=n;enter();setTimeout(function(){b.className="sheet on";busy=0;},700);},400);}');
  L.push('function tap(){var t=S[i].getAttribute("data-t");if(t==="envelope"||t==="outro")return;if(t==="message"&&typing){skip();return;}if(t==="scratch"&&!revealed)return;go(i+1);}');
  L.push('var stage=document.getElementById("stage");stage.addEventListener("click",tap);');
  L.push('var sy=null;stage.addEventListener("touchstart",function(e){sy=e.touches[0]?e.touches[0].clientY:null;},{passive:true});');
  L.push('stage.addEventListener("touchend",function(e){var en=e.changedTouches[0]?e.changedTouches[0].clientY:null;if(sy!=null&&en!=null&&sy-en>46)tap();sy=null;},{passive:true});');
  L.push('document.getElementById("seal").addEventListener("click",function(e){e.stopPropagation();if(busy)return;if(RM){go(1);return;}busy=1;');
  L.push('document.getElementById("fl").style.animation="flap .44s cubic-bezier(.3,0,.2,1) forwards";');
  L.push('document.getElementById("sh").style.animation="slip .6s .36s cubic-bezier(.25,.9,.3,1) forwards";');
  L.push('document.getElementById("envlift").style.animation="lift .6s .42s cubic-bezier(.4,0,.6,1) both";');
  L.push('document.getElementById("envbox").style.animation="gone .3s .78s ease-in forwards";');
  L.push('setTimeout(function(){var a=S[0],b=S[1];a.className="sheet";b.className="sheet on in";i=1;enter();setTimeout(function(){b.className="sheet on";busy=0;},700);},1080);});');
  L.push('function scr(){var cv=document.getElementById("cv"),hid=document.getElementById("hid"),hint=document.getElementById("sh2");if(!cv)return;');
  L.push('if(RM){cv.style.display="none";hid.className="txt on";revealed=1;hint.textContent="tap to keep going";return;}');
  L.push('var r=cv.getBoundingClientRect();if(!r.width){setTimeout(scr,60);return;}');
  L.push('var dpr=Math.min(window.devicePixelRatio||1,2);cv.width=r.width*dpr;cv.height=r.height*dpr;');
  L.push('var x=cv.getContext("2d");x.setTransform(dpr,0,0,dpr,0,0);');
  L.push('var g=x.createLinearGradient(0,0,r.width,r.height);g.addColorStop(0,G1);g.addColorStop(1,G2);x.fillStyle=g;x.fillRect(0,0,r.width,r.height);');
  L.push('x.fillStyle="rgba(255,255,255,.16)";for(var b=0;b<90;b++){x.beginPath();x.arc(Math.random()*r.width,Math.random()*r.height,2+Math.random()*4,0,6.284);x.fill();}');
  L.push('x.fillStyle="rgba(255,255,255,.95)";x.font=\'800 15px "Bricolage Grotesque",system-ui,sans-serif\';x.textAlign="center";x.textBaseline="middle";x.fillText("SCRATCH ME",r.width/2,r.height/2);');
  L.push('var dr=0,lp=null,ls=0,vb=0;');
  L.push('function pt(ev){var b=cv.getBoundingClientRect();return{x:ev.clientX-b.left,y:ev.clientY-b.top};}');
  L.push('function er(a,b){x.globalCompositeOperation="destination-out";var dx=b.x-a.x,dy=b.y-a.y,n=Math.max(1,Math.ceil(Math.sqrt(dx*dx+dy*dy)/6));for(var k=0;k<=n;k++){x.beginPath();x.arc(a.x+dx*(k/n),a.y+dy*(k/n),28,0,6.284);x.fill();}x.globalCompositeOperation="source-over";}');
  L.push('function chk(f){var t=Date.now();if(!f&&t-ls<300)return;ls=t;var dt=x.getImageData(0,0,cv.width,cv.height).data,c=0,o=0;for(var p=3;p<dt.length;p+=64){o++;if(dt[p]<24)c++;}if(o&&c/o>=.45)fin();}');
  L.push('function fin(){if(revealed)return;revealed=1;cv.style.opacity=0;hid.className="txt on";hint.textContent="tap to keep going";setTimeout(function(){cv.style.display="none";},460);}');
  L.push('cv.addEventListener("pointerdown",function(e){e.stopPropagation();dr=1;lp=pt(e);er(lp,lp);if(!vb){vb=1;if(navigator.vibrate)navigator.vibrate(12);}try{cv.setPointerCapture(e.pointerId);}catch(z){}});');
  L.push('cv.addEventListener("pointermove",function(e){if(!dr)return;var p=pt(e);er(lp,p);lp=p;chk(0);});');
  L.push('cv.addEventListener("pointerup",function(){if(!dr)return;dr=0;chk(1);});');
  L.push('cv.addEventListener("pointerleave",function(){if(!dr)return;dr=0;chk(1);});}');
  L.push('marks();})();');
  L.push('</' + SC + '></body></html>');
  return L.join('\n');
}
