/* ============================================================
   DeFi Anabolik — app shell, router, theme, PWA glue
   ============================================================ */

const ACCENTS = {
  red:    {c:'#e8442b', d:'#c2371f'},
  green:  {c:'#16a34a', d:'#138a3e'},
  blue:   {c:'#2563eb', d:'#1d4fd0'},
  amber:  {c:'#f5b400', d:'#d99e00'},
  violet: {c:'#a855f7', d:'#9032e6'},
};

const TABS = [
  {k:'dashboard', label:'Özet',    render:()=>Dashboard.render()},
  {k:'program',   label:'Program', render:()=>Program.render()},
  {k:'history',   label:'Geçmiş',  render:()=>History.render()},
  {k:'profile',   label:'Profil',  render:()=>Profile.render()},
];

const App = (() => {
  let current='dashboard';

  function applyTheme(){
    const s=State.settings;
    let theme=s.theme;
    if(theme==='system') theme = window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';
    document.documentElement.setAttribute('data-theme', theme);
    const acc=ACCENTS[s.accent]||ACCENTS.red;
    document.documentElement.style.setProperty('--accent', acc.c);
    document.documentElement.style.setProperty('--accent-d', acc.d);
    const tc=document.querySelector('meta[name="theme-color"]');
    if(tc) tc.setAttribute('content', theme==='light'?'#ffffff':'#0d0e10');
  }

  function go(tab){
    current=tab;
    renderTab();
    document.querySelectorAll('.tabbar .tab').forEach(t=> t.classList.toggle('on', t.dataset.tab===tab));
    const v=$('#view'); if(v) v.scrollTop=0;
    window.scrollTo(0,0);
  }

  function renderTab(){
    const t=TABS.find(t=>t.k===current)||TABS[0];
    State.ui.openEx = State.ui.openEx || new Set();
    t.render();
  }

  // re-render data-dependent chrome (tab badge + current dashboard)
  function refreshChrome(){
    const dot=document.querySelector('.tab[data-tab="program"] .live-dot');
    if(dot) dot.classList.toggle('show', !!State.active);
    if(current==='dashboard') Dashboard.render();
  }

  function bindTabs(){
    document.querySelectorAll('.tabbar .tab').forEach(t=> t.onclick=()=>{ buzz(10); go(t.dataset.tab); });
  }

  // ---- reminder (opens-app nudge) ----
  function checkReminder(){
    if(!State.settings.reminder || !('Notification'in window) || Notification.permission!=='granted') return;
    const dates=[...new Set(State.logs.map(l=>l.date))].sort();
    if(!dates.length) return;
    const lastD=parseDate(dates[dates.length-1]);
    const days=Math.floor((Date.now()-lastD)/86400000);
    if(days>=3){
      try{ new Notification('DeFi Anabolik', {body:`${days} gündür antrenman yok — hadi bakalım, sıkı dur! 💪`}); }catch(e){}
    }
  }

  // ---- iOS add-to-home hint ----
  function maybeInstallHint(){
    const standalone = window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
    const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
    if(standalone || localStorage.getItem('a2hs_dismissed')) return;
    if(!isIOS) return;
    const b=el(`<div class="a2hs">
      <div class="a2hs-txt"><b>Ana ekrana ekle</b><span>Paylaş <span class="sh">􀈂</span> → “Ana Ekrana Ekle” ile tam ekran, çevrimdışı kullan.</span></div>
      <button class="a2hs-x" aria-label="Kapat">✕</button></div>`);
    b.querySelector('.a2hs-x').onclick=()=>{ b.remove(); localStorage.setItem('a2hs_dismissed','1'); };
    document.body.appendChild(b);
  }

  async function init(){
    State.ui = { openEx:new Set() };
    try{ await Store.init(); }
    catch(e){ console.error(e); $('#view').innerHTML='<div class="empty"><p class="empty-t">Depolama açılamadı</p><p class="empty-s">'+esc(e.message)+'</p></div>'; }
    State.settings.lastPhase = State.settings.lastPhase || 'f1';
    applyTheme();
    window.matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', ()=>{ if(State.settings.theme==='system') applyTheme(); });
    bindTabs();
    go('dashboard');
    refreshChrome();
    checkReminder();
    maybeInstallHint();

    // service worker — auto-reload once when a new version takes control
    if('serviceWorker' in navigator){
      let refreshing=false;
      navigator.serviceWorker.addEventListener('controllerchange', ()=>{
        if(refreshing) return; refreshing=true; window.location.reload();
      });
      try{
        const reg=await navigator.serviceWorker.register('sw.js');
        reg.update?.();
      }catch(e){ /* file:// or unsupported */ }
    }
  }

  return { init, go, applyTheme, refreshChrome };
})();

document.addEventListener('DOMContentLoaded', App.init);
