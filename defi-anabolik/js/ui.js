/* ============================================================
   DeFi Anabolik — UI utilities: DOM helpers, sheet/modal,
   in-app YouTube player, toast, haptics, rest timer
   ============================================================ */

// ---------- tiny DOM helpers ----------
const $  = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
function el(html){ const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstElementChild; }
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function fmtNum(n){ if(n==null||n==='') return '–'; return (Math.round(n*10)/10).toLocaleString('tr-TR'); }
// parse a decimal that may use a comma separator (TR locale keypad) → number | null
function parseDec(v){ if(v==null) return null; const s=String(v).trim().replace(',','.'); if(s==='') return null; const n=parseFloat(s); return isNaN(n)?null:n; }

// ---------- haptics ----------
function buzz(ms=20){ if(State.settings.vibrate && navigator.vibrate){ try{navigator.vibrate(ms);}catch(e){} } }

// ---------- toast ----------
let toastT=null;
function toast(msg, kind=''){
  let t=$('#toast');
  if(!t){ t=el('<div id="toast"></div>'); document.body.appendChild(t); }
  t.className = kind; t.textContent=msg; t.classList.add('show');
  clearTimeout(toastT);
  toastT=setTimeout(()=>t.classList.remove('show'), 2200);
}

// ---------- bottom sheet / modal ----------
function openSheet({title, body, footer, onClose, full}={}){
  closeSheet(true);
  const back = el(`<div class="sheet-back"></div>`);
  const sheet = el(`<div class="sheet${full?' full':''}" role="dialog" aria-modal="true">
    <div class="sheet-grip"></div>
    <div class="sheet-head">
      <h3 class="sheet-title"></h3>
      <button class="sheet-x" aria-label="Kapat">✕</button>
    </div>
    <div class="sheet-body"></div>
    <div class="sheet-foot"></div>
  </div>`);
  sheet.querySelector('.sheet-title').textContent = title||'';
  const bodyEl = sheet.querySelector('.sheet-body');
  if(typeof body==='string') bodyEl.innerHTML=body; else if(body) bodyEl.appendChild(body);
  const footEl = sheet.querySelector('.sheet-foot');
  if(footer){ if(typeof footer==='string') footEl.innerHTML=footer; else footEl.appendChild(footer); }
  else footEl.remove();
  back.appendChild(sheet);
  document.body.appendChild(back);
  document.body.classList.add('no-scroll');
  requestAnimationFrame(()=>back.classList.add('open'));
  const close = ()=>{ closeSheet(); if(onClose) onClose(); };
  sheet.querySelector('.sheet-x').onclick = close;
  back.addEventListener('click', e=>{ if(e.target===back) close(); });
  back._close = close;
  return { back, sheet, bodyEl, footEl, close };
}
function closeSheet(immediate){
  const back=$('.sheet-back');
  if(!back) return;
  document.body.classList.remove('no-scroll');
  if(immediate){ back.remove(); return; }
  back.classList.remove('open');
  setTimeout(()=>back.remove(), 240);
}

// ---------- in-app YouTube player ----------
function playVideo(vidId, label){
  const embed = YT_EMBED(vidId);
  const wrap = el(`<div class="video-wrap">
    <div class="video-frame">
      <iframe src="${embed}" title="${esc(label||'video')}" frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
    </div>
    <a class="video-ext" href="${YT_WATCH(vidId)}" target="_blank" rel="noopener">YouTube'da aç ↗</a>
  </div>`);
  openSheet({ title: label||'Video', body: wrap });
}

// ---------- confirm dialog ----------
function confirmSheet(message, {okText='Evet', cancelText='Vazgeç', danger}={}){
  return new Promise(resolve=>{
    const foot = el(`<div class="btn-row">
      <button class="btn ghost wide">${esc(cancelText)}</button>
      <button class="btn ${danger?'danger':'solid'} wide">${esc(okText)}</button>
    </div>`);
    const s = openSheet({ title:'', body:`<p class="confirm-msg">${esc(message)}</p>`, footer:foot, onClose:()=>resolve(false) });
    foot.children[0].onclick=()=>{ s.close(); resolve(false); };
    foot.children[1].onclick=()=>{ closeSheet(); resolve(true); };
  });
}

// ---------- backup (share sheet on iOS, download fallback) ----------
// Build the snapshot SYNCHRONOUSLY from in-memory State so navigator.share()
// is the first await — iOS drops the user-gesture activation across any await.
function backupJSON(){
  const data = { app:'defi-anabolik', version:1, exportedAt:new Date().toISOString(),
    settings:State.settings, active:State.active, logs:State.logs, metrics:State.metrics };
  return JSON.stringify(data, null, 2);
}
// returns 'shared' | 'downloaded' | 'cancelled' | 'error'
async function backupNow(){
  const json = backupJSON();
  const filename = `defi-anabolik-yedek-${todayStr()}.json`;
  try{
    const file = new File([json], filename, {type:'application/json'});
    if(navigator.canShare && navigator.canShare({files:[file]})){
      await navigator.share({ files:[file], title:'DeFi Anabolik yedek' });
      return 'shared';
    }
  }catch(e){ if(e && e.name==='AbortError') return 'cancelled'; /* else fall through to download */ }
  try{
    const blob=new Blob([json],{type:'application/json'});
    const url=URL.createObjectURL(blob); const a=document.createElement('a');
    a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
    return 'downloaded';
  }catch(e){ return 'error'; }
}

// ============================================================
//  Rest timer  (auto-starts after a set is ticked)
// ============================================================
const RestTimer = (() => {
  let remaining=0, total=0, iv=null, audioCtx=null;
  function ensureBar(){
    let bar=$('#rest-bar');
    if(!bar){
      bar=el(`<div id="rest-bar">
        <button class="rest-adj" data-d="-15">−15</button>
        <div class="rest-main">
          <div class="rest-ring"><svg viewBox="0 0 44 44"><circle class="rt-bg" cx="22" cy="22" r="19"/><circle class="rt-fg" cx="22" cy="22" r="19"/></svg><span class="rest-time">0:00</span></div>
          <div class="rest-meta"><b>Dinlenme</b><span class="rest-sub">sıra sende</span></div>
        </div>
        <button class="rest-adj" data-d="15">+15</button>
        <button class="rest-skip" aria-label="Geç">✕</button>
      </div>`);
      document.body.appendChild(bar);
      bar.querySelectorAll('.rest-adj').forEach(b=> b.onclick=()=>adjust(+b.dataset.d));
      bar.querySelector('.rest-skip').onclick=()=>stop();
    }
    return bar;
  }
  function fmt(s){ const m=Math.floor(s/60); return m+':'+String(s%60).padStart(2,'0'); }
  function render(){
    const bar=$('#rest-bar'); if(!bar) return;
    bar.querySelector('.rest-time').textContent=fmt(Math.max(0,remaining));
    const c=bar.querySelector('.rt-fg'); const len=2*Math.PI*19;
    const frac = total>0 ? Math.max(0,remaining)/total : 0;
    c.style.strokeDasharray=len; c.style.strokeDashoffset=len*(1-frac);
  }
  function tick(){
    remaining--; render();
    if(remaining<=0){ done(); }
  }
  function start(sec){
    sec = sec || (State.active ? (PROGRAM[State.active.phase].rest||90) : 90);
    total=sec; remaining=sec;
    const bar=ensureBar(); bar.classList.add('show'); bar.classList.remove('done');
    render();
    clearInterval(iv); iv=setInterval(tick,1000);
  }
  function adjust(d){ remaining=Math.max(5,remaining+d); total=Math.max(total,remaining); render(); }
  function stop(){ clearInterval(iv); iv=null; const bar=$('#rest-bar'); if(bar) bar.classList.remove('show'); }
  function done(){
    clearInterval(iv); iv=null; remaining=0; render();
    const bar=$('#rest-bar'); if(bar) bar.classList.add('done');
    buzz([90,60,90]); beep();
    bar && bar.querySelector('.rest-sub') && (bar.querySelector('.rest-sub').textContent='hadi bakalım! 💪');
    setTimeout(stop, 2500);
  }
  function beep(){
    if(!State.settings.sound) return;
    try{
      audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
      [0,0.18,0.36].forEach(t=>{
        const o=audioCtx.createGain(); o.gain.setValueAtTime(0.0001,audioCtx.currentTime+t);
        o.gain.exponentialRampToValueAtTime(0.25,audioCtx.currentTime+t+0.02);
        o.gain.exponentialRampToValueAtTime(0.0001,audioCtx.currentTime+t+0.15);
        const osc=audioCtx.createOscillator(); osc.type='sine'; osc.frequency.value=880;
        osc.connect(o); o.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime+t); osc.stop(audioCtx.currentTime+t+0.16);
      });
    }catch(e){}
  }
  return { start, stop, adjust };
})();
