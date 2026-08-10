import { Draft, esc, jsonLit, pad, serialOf } from './card';
import { STOCKS } from './stocks';

/**
 * Returns a complete, self-contained HTML document: every sheet, the
 * photograph inlined as a data URL, and the tap logic. No network, no Dearly.
 * The recipient can keep this file forever.
 */
export function buildStandalone(d: Draft): string {
  const th = STOCKS[d.theme] || STOCKS.paper;
  const photo = d.photo && d.photo.indexOf('data:image/') === 0 ? d.photo : '';
  const serial = serialOf(d);
  const SC = 'scr' + 'ipt';
  const OPEN = '<' + SC + '>';
  const CLOSE = '</' + SC + '>';

  const sheets = ['envelope', 'cover', 'message'];
  if (photo) sheets.push('photo');
  if ((d.hidden || '').trim()) sheets.push('scratch');
  sheets.push('outro');
  const total = sheets.length;

  const L: string[] = [];
  L.push('<!DOCTYPE html>');
  L.push('<html lang="en"><head>');
  L.push('<meta charset="utf-8">');
  L.push('<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
  L.push('<title>' + esc(d.title || 'A card for you') + '</title>');
  L.push('<meta property="og:title" content="' + esc(d.title || 'A card for you') + '">');
  L.push('<meta property="og:description" content="' + esc(d.teaser) + '">');
  L.push('<link rel="preconnect" href="https://fonts.googleapis.com">');
  L.push('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>');
  L.push('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500&family=Barlow+Condensed:wght@600&display=swap">');
  L.push('<style>');
  L.push(':root{--bg:' + th.bg + ';--surface:' + th.surface + ';--text:' + th.text + ';--accent:' + th.accent + ';--kicker:' + th.kicker + ';--line:' + th.divider + ';--env:' + th.env + ';--flap:' + th.envFlap + ';--front:' + th.envFront + ';--dim:color-mix(in srgb,' + th.text + ' 58%,transparent)}');
  L.push('*{box-sizing:border-box}');
  L.push('html,body{margin:0;height:100%;overflow:hidden;background:var(--bg);color:var(--text);font-family:Barlow,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}');
  L.push('h1,h2,h3{font-family:"Barlow Condensed",system-ui,sans-serif;font-weight:600;line-height:1.06;letter-spacing:-.015em;margin:0}');
  L.push('.bgrid{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.5;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:68px 68px}');
  L.push('.wrap{position:relative;z-index:2;height:100dvh;max-width:470px;margin:0 auto;display:flex;flex-direction:column}');
  L.push('.head{flex:none;display:flex;align-items:center;gap:12px;padding:18px 24px 0}');
  L.push('.mono{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--dim);white-space:nowrap}');
  L.push('.rule{flex:1;height:1px;background:var(--line)}');
  L.push('.ticks{flex:none;display:flex;gap:3px;padding:10px 24px 0}');
  L.push('.ticks i{flex:1;height:2px;background:var(--text);opacity:.22;transition:opacity .28s}');
  L.push('.ticks i.on{background:var(--accent);opacity:1}');
  L.push('.stage{flex:1;display:flex;align-items:center;justify-content:center;padding:14px 24px 30px;-webkit-tap-highlight-color:transparent}');
  L.push('.sheet{display:none;flex-direction:column;align-items:center;gap:18px;width:100%}');
  L.push('.sheet.on{display:flex}');
  L.push('.plate{position:relative;width:min(348px,84vw);border:1px solid var(--line);padding:28px 24px}');
  L.push('.tall{height:min(500px,60dvh)}');
  L.push('.c{position:absolute;width:11px;height:11px;color:color-mix(in srgb,var(--text) 55%,transparent)}');
  L.push('.c:before,.c:after{content:"";position:absolute;background:currentColor}');
  L.push('.c:before{left:5px;top:0;width:1px;height:100%}.c:after{top:5px;left:0;width:100%;height:1px}');
  L.push('.tl{top:-6px;left:-6px}.tr{top:-6px;right:-6px}.bl{bottom:-6px;left:-6px}.br{bottom:-6px;right:-6px}');
  L.push('.kick{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--kicker)}');
  L.push('.btn{font-family:"Barlow Condensed",system-ui,sans-serif;font-weight:600;font-size:14px;letter-spacing:.02em;min-height:44px;padding:11px 26px;background:var(--accent);color:var(--bg);border:1px solid var(--accent);border-radius:0;cursor:pointer;position:relative;white-space:nowrap}');
  L.push('.btn .c{color:var(--accent)}');
  L.push('.hint{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--dim);min-height:12px}');
  L.push('.dash{width:44px;height:1px;background:var(--accent)}');
  L.push('.env{position:relative;width:272px;height:178px;perspective:900px}');
  L.push('.env>div{position:absolute;inset:0;transform-style:preserve-3d}');
  L.push('.env b{position:absolute;inset:0;background:var(--env);border:1px solid var(--line)}');
  L.push('.env .sh{position:absolute;inset:0}');
  L.push('.env .sh i{position:absolute;top:15px;left:17px;width:238px;height:148px;background:var(--bg);border:1px solid var(--line)}');
  L.push('.env .fr{position:absolute;inset:0;background:var(--front);clip-path:polygon(0 0,50% 46%,100% 0,100% 100%,0 100%);border-left:1px solid var(--line);border-right:1px solid var(--line);border-bottom:1px solid var(--line)}');
  L.push('.env .fl{position:absolute;top:0;left:0;width:100%;height:88px;transform-origin:top center;transform-style:preserve-3d}');
  L.push('.env .fl i{position:absolute;inset:0;background:var(--flap);clip-path:polygon(0 0,100% 0,50% 100%);border-top:1px solid var(--line)}');
  L.push('.msg{margin:16px 0 0;font-size:16px;line-height:1.68;text-wrap:pretty}');
  L.push('.bar{display:flex;justify-content:space-between;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--kicker);padding-bottom:12px;border-bottom:1px solid var(--line)}');
  L.push('.fig{position:relative;width:min(320px,82vw);padding:15px 15px 17px;border:1px solid var(--line);margin:0}');
  L.push('.duo{position:relative;width:100%;aspect-ratio:1/1;overflow:hidden;background:var(--surface)}');
  L.push('.duo img{width:100%;height:100%;object-fit:cover;display:block}');
  L.push('.duo:after{content:"";position:absolute;inset:0;background:var(--accent);mix-blend-mode:color;pointer-events:none}');
  L.push('.panel{position:relative;width:100%;max-width:266px;height:150px;border:1px solid var(--line)}');
  L.push('.panel .txt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:18px;text-align:center;opacity:0;transition:opacity .38s}');
  L.push('.panel .txt.on{opacity:1}');
  L.push('.panel canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;transition:opacity .48s}');
  L.push('@keyframes pIn{0%{transform:translateY(46dvh) rotate(1.5deg);opacity:0}44%{opacity:1}76%{transform:translateY(-6px) rotate(-.3deg)}100%{transform:none;opacity:1}}');
  L.push('@keyframes pOut{0%{transform:none;opacity:1}20%{transform:translateY(-8px)}100%{transform:translate(-6%,-54dvh) rotate(-2deg);opacity:0}}');
  L.push('@keyframes flap{to{transform:rotateX(-172deg)}}');
  L.push('@keyframes lift{to{transform:translateY(24px) scale(.97);opacity:0}}');
  L.push('@keyframes slipout{to{transform:translateY(-112px)}}');
  L.push('@keyframes goaway{to{opacity:0}}');
  L.push('@keyframes dev{0%{filter:blur(13px) contrast(.6) brightness(1.3);transform:scale(1.02)}100%{filter:none;transform:scale(1)}}');
  L.push('@keyframes up{0%{opacity:0;transform:translateY(5px)}100%{opacity:1;transform:none}}');
  L.push('@keyframes car{0%,49%{opacity:1}50%,100%{opacity:0}}');
  L.push('.in{animation:pIn .66s cubic-bezier(.2,.9,.28,1) both}.out{animation:pOut .38s cubic-bezier(.4,0,.7,.35) forwards}');
  L.push('.car{display:inline-block;width:7px;height:15px;margin-left:2px;background:var(--accent);animation:car .8s steps(1) infinite}');
  L.push('.late{animation:up .7s 1.6s both}');
  L.push('@media (prefers-reduced-motion:reduce){*{animation-duration:1ms !important;animation-delay:0ms !important;transition-duration:1ms !important}}');
  L.push('</style></head><body>');
  L.push('<div class="bgrid"></div><div class="wrap">');
  L.push('<div class="head"><span class="mono" id="sn">Sheet 01 / ' + pad(total) + '</span><span class="rule"></span><span class="mono">' + esc(serial) + '</span></div>');
  L.push('<div class="ticks" id="tk"></div>');
  L.push('<div class="stage" id="stage">');

  L.push('<div class="sheet on" data-t="envelope"><div style="display:flex;flex-direction:column;align-items:center;gap:24px;text-align:center" id="envbox">');
  L.push('<span class="kick">Sealed dispatch</span>');
  L.push('<div id="envlift"><div class="env"><div><b></b><div class="sh" id="sh"><i></i></div><div class="fr"></div><div class="fl" id="fl"><i></i></div></div></div></div>');
  L.push('<p style="margin:0;max-width:30ch;font-family:\'Barlow Condensed\',system-ui,sans-serif;font-weight:600;font-size:23px;line-height:1.24">' + esc(d.teaser) + '</p>');
  L.push('<button class="btn" id="seal"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>Break the seal</button>');
  L.push('</div></div>');

  L.push('<div class="sheet" data-t="cover"><div class="plate tall" style="display:flex;flex-direction:column;justify-content:space-between">');
  L.push('<i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>');
  L.push('<span class="kick">Issued to ' + esc(d.recipient) + '</span>');
  L.push('<div style="display:flex;flex-direction:column;gap:12px"><h2 style="font-size:42px">' + esc(d.title) + '</h2><span class="dash"></span><p style="margin:0;font-size:15px;line-height:1.6;color:var(--dim)">' + esc(d.subtitle) + '</p></div>');
  L.push('<div class="mono" style="display:flex;justify-content:space-between"><span>Drawn by hand</span><span>' + esc(serial) + '</span></div>');
  L.push('</div><span class="hint late">Tap to advance</span></div>');

  L.push('<div class="sheet" data-t="message"><div class="plate tall" style="display:flex;flex-direction:column">');
  L.push('<i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>');
  L.push('<div class="bar"><span>Message</span><span>' + pad(sheets.indexOf('message') + 1) + ' / ' + pad(total) + '</span></div>');
  L.push('<p class="msg"><span id="tw"></span><i class="car" id="cr"></i></p>');
  L.push('</div><span class="hint" id="mh">Tap to skip</span></div>');

  if (photo) {
    L.push('<div class="sheet" data-t="photo"><figure class="fig">');
    L.push('<i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>');
    L.push('<div id="dev"><div class="duo"><img alt="' + esc(d.caption) + '" src="' + photo + '"></div></div>');
    L.push('<figcaption style="margin-top:14px;display:flex;flex-direction:column;gap:6px"><span style="font-size:15px;line-height:1.5">' + esc(d.caption) + '</span><span class="mono">' + esc(d.meta) + '</span></figcaption>');
    L.push('</figure><span class="hint late">Tap to advance</span></div>');
  }

  if ((d.hidden || '').trim()) {
    L.push('<div class="sheet" data-t="scratch"><div class="plate tall" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px">');
    L.push('<i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>');
    L.push('<div style="display:flex;flex-direction:column;align-items:center;gap:7px"><span class="kick">Withheld</span><h3 style="font-size:25px;text-align:center">' + esc(d.prompt) + '</h3></div>');
    L.push('<div class="panel"><div class="txt" id="hid"><span style="font-family:\'Barlow Condensed\',system-ui,sans-serif;font-weight:600;font-size:25px;line-height:1.16">' + esc(d.hidden) + '</span></div><canvas id="cv"></canvas></div>');
    L.push('</div><span class="hint" id="sh2"></span></div>');
  }

  L.push('<div class="sheet" data-t="outro"><div class="plate tall" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center">');
  L.push('<i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>');
  L.push('<h2 style="font-size:40px">Keep this one.</h2><span class="dash"></span>');
  L.push('<span class="mono" style="max-width:26ch;line-height:1.8">Drawn for one person / not for everyone</span>');
  L.push('</div><span class="hint">End of set</span></div>');

  L.push('</div></div>');
  L.push(OPEN);
  L.push('(function(){');
  L.push('var MSG=' + jsonLit(d.message) + ',HATCH="' + th.hatch + '";');
  L.push('var S=[].slice.call(document.querySelectorAll(".sheet")),i=0,N=S.length,busy=0,typing=0,revealed=0,tmr;');
  L.push('var RM=window.matchMedia&&window.matchMedia("(prefers-reduced-motion:reduce)").matches;');
  L.push('var tk=document.getElementById("tk");for(var q=0;q<N;q++){tk.appendChild(document.createElement("i"));}');
  L.push('function marks(){var t=tk.children;for(var k=0;k<t.length;k++)t[k].className=(k===i?"on":"");document.getElementById("sn").textContent="Sheet "+("0"+(i+1)).slice(-2)+" / "+("0"+N).slice(-2);}');
  L.push('function typ(){var el=document.getElementById("tw"),cr=document.getElementById("cr"),mh=document.getElementById("mh");');
  L.push('if(RM||!MSG){el.textContent=MSG;cr.style.display="none";mh.textContent="Tap to advance";return;}');
  L.push('var n=0;typing=1;cr.style.display="";mh.textContent="Tap to skip";clearTimeout(tmr);');
  L.push('function st(){n++;el.textContent=MSG.slice(0,n);if(n>=MSG.length){typing=0;cr.style.display="none";mh.textContent="Tap to advance";return;}var c=MSG.charAt(n-1),x=MSG.charAt(n);tmr=setTimeout(st,(c==="."||c==="!"||c==="?")&&x===" "?320:32);}');
  L.push('tmr=setTimeout(st,400);}');
  L.push('function skip(){clearTimeout(tmr);typing=0;document.getElementById("tw").textContent=MSG;document.getElementById("cr").style.display="none";document.getElementById("mh").textContent="Tap to advance";}');
  L.push('function dev(){var v=document.getElementById("dev");if(v&&!RM)v.style.animation="dev 2.4s cubic-bezier(.24,.7,.3,1) both";}');
  L.push('function enter(){var t=S[i].getAttribute("data-t");if(t==="message")typ();if(t==="photo")dev();if(t==="scratch")scr();marks();}');
  L.push('function go(n){if(busy||n>=N)return;busy=1;var a=S[i],b=S[n];');
  L.push('if(RM){a.className="sheet";b.className="sheet on";i=n;busy=0;enter();return;}');
  L.push('a.className="sheet on out";setTimeout(function(){a.className="sheet";b.className="sheet on in";i=n;enter();setTimeout(function(){b.className="sheet on";busy=0;},660);},380);}');
  L.push('function tap(){var t=S[i].getAttribute("data-t");if(t==="envelope"||t==="outro")return;if(t==="message"&&typing){skip();return;}if(t==="scratch"&&!revealed)return;go(i+1);}');
  L.push('var stage=document.getElementById("stage");stage.addEventListener("click",tap);');
  L.push('var sy=null;stage.addEventListener("touchstart",function(e){sy=e.touches[0]?e.touches[0].clientY:null;},{passive:true});');
  L.push('stage.addEventListener("touchend",function(e){var en=e.changedTouches[0]?e.changedTouches[0].clientY:null;if(sy!=null&&en!=null&&sy-en>46)tap();sy=null;},{passive:true});');
  L.push('document.getElementById("seal").addEventListener("click",function(e){e.stopPropagation();if(busy)return;if(RM){go(1);return;}busy=1;');
  L.push('document.getElementById("fl").style.animation="flap .44s cubic-bezier(.3,0,.2,1) forwards";');
  L.push('document.getElementById("sh").style.animation="slipout .6s .36s cubic-bezier(.25,.9,.3,1) forwards";');
  L.push('document.getElementById("envlift").style.animation="lift .6s .42s cubic-bezier(.4,0,.6,1) both";');
  L.push('document.getElementById("envbox").style.animation="goaway .3s .78s ease-in forwards";');
  L.push('setTimeout(function(){var a=S[0],b=S[1];a.className="sheet";b.className="sheet on in";i=1;enter();setTimeout(function(){b.className="sheet on";busy=0;},660);},1080);});');
  L.push('function scr(){var cv=document.getElementById("cv"),hid=document.getElementById("hid"),hint=document.getElementById("sh2");if(!cv)return;');
  L.push('if(RM){cv.style.display="none";hid.className="txt on";revealed=1;hint.textContent="Tap to advance";return;}');
  L.push('var r=cv.getBoundingClientRect();if(!r.width){setTimeout(scr,60);return;}');
  L.push('var dpr=Math.min(window.devicePixelRatio||1,2);cv.width=r.width*dpr;cv.height=r.height*dpr;');
  L.push('var x=cv.getContext("2d");x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle=HATCH;x.fillRect(0,0,r.width,r.height);');
  L.push('x.strokeStyle="rgba(255,255,255,.18)";x.lineWidth=1;');
  L.push('for(var p=-r.height;p<r.width+r.height;p+=7){x.beginPath();x.moveTo(p,0);x.lineTo(p+r.height,r.height);x.stroke();}');
  L.push('x.strokeStyle="rgba(255,255,255,.3)";x.strokeRect(6.5,6.5,r.width-13,r.height-13);');
  L.push('x.fillStyle="rgba(255,255,255,.92)";x.font=\'600 12px "Barlow Condensed",system-ui,sans-serif\';');
  L.push('x.textAlign="center";x.textBaseline="middle";x.fillText("R U B   T O   C L E A R",r.width/2,r.height/2);');
  L.push('var dr=0,lp=null,ls=0,vib=0;');
  L.push('function pt(ev){var b=cv.getBoundingClientRect();return{x:ev.clientX-b.left,y:ev.clientY-b.top};}');
  L.push('function er(a,b){x.globalCompositeOperation="destination-out";var dx=b.x-a.x,dy=b.y-a.y,n=Math.max(1,Math.ceil(Math.sqrt(dx*dx+dy*dy)/6));');
  L.push('for(var k=0;k<=n;k++){x.beginPath();x.arc(a.x+dx*(k/n),a.y+dy*(k/n),26,0,6.284);x.fill();}x.globalCompositeOperation="source-over";}');
  L.push('function chk(f){var t=Date.now();if(!f&&t-ls<300)return;ls=t;var dt=x.getImageData(0,0,cv.width,cv.height).data,c=0,o=0;');
  L.push('for(var p=3;p<dt.length;p+=64){o++;if(dt[p]<24)c++;}if(o&&c/o>=.45)fin();}');
  L.push('function fin(){if(revealed)return;revealed=1;cv.style.opacity=0;hid.className="txt on";hint.textContent="Tap to advance";setTimeout(function(){cv.style.display="none";},480);}');
  L.push('cv.addEventListener("pointerdown",function(e){e.stopPropagation();dr=1;lp=pt(e);er(lp,lp);if(!vib){vib=1;if(navigator.vibrate)navigator.vibrate(12);}try{cv.setPointerCapture(e.pointerId);}catch(z){}});');
  L.push('cv.addEventListener("pointermove",function(e){if(!dr)return;var p=pt(e);er(lp,p);lp=p;chk(0);});');
  L.push('cv.addEventListener("pointerup",function(){if(!dr)return;dr=0;chk(1);});');
  L.push('cv.addEventListener("pointerleave",function(){if(!dr)return;dr=0;chk(1);});}');
  L.push('marks();');
  L.push('})();');
  L.push(CLOSE + '</body></html>');
  return L.join('\n');
}
