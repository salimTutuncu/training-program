/* ============================================================
   DeFi Anabolik — History views (by session · by exercise)
   ============================================================ */

const History = (() => {

  function mode(){ return State.ui.histMode || 'session'; }

  function render(){
    const view=$('#view');
    const m=mode();
    view.innerHTML=`
      <div class="topbar"><div><div class="kicker">Antrenman</div><h1 class="h1">Geçmiş</h1></div></div>
      <div class="seg">
        <button class="seg-b${m==='session'?' on':''}" data-m="session">Seanslar</button>
        <button class="seg-b${m==='exercise'?' on':''}" data-m="exercise">Harekete göre</button>
      </div>
      <div id="histBody"></div>`;
    view.querySelectorAll('[data-m]').forEach(b=> b.onclick=()=>{ State.ui.histMode=b.dataset.m; render(); });
    m==='session'? renderSessions() : renderExercises();
  }

  // ---------- by session ----------
  function renderSessions(){
    const body=$('#histBody');
    const sessions=sessionDates();
    if(!sessions.length){ body.innerHTML=emptyState('Henüz tamamlanmış seans yok.','Program sekmesinden ilk antrenmanını kaydet.'); return; }
    body.innerHTML = sessions.map(([date,logs])=>{
      const vol=logs.reduce((t,l)=>t+logVolume(l),0);
      const phase=PROGRAM[logs[0].phase]?.name||'';
      const names=logs.map(l=>l.exName).slice(0,3).join(', ')+(logs.length>3?` +${logs.length-3}`:'');
      return `<button class="sess-card" data-date="${date}">
        <div class="sess-top">
          <div><div class="sess-date">${esc(fmtDateLong(date))}</div><div class="sess-meta">${esc(phase)} · ${logs.length} hareket</div></div>
          <div class="sess-vol"><b>${fmtNum(vol)}</b><span>kg hacim</span></div>
        </div>
        <div class="sess-ex">${esc(names)}</div>
      </button>`;
    }).join('');
    body.querySelectorAll('[data-date]').forEach(b=> b.onclick=()=>showSession(b.dataset.date));
  }

  function showSession(date){
    const logs=State.logs.filter(l=>l.date===date).sort((a,b)=>a.ts-b.ts);
    const vol=logs.reduce((t,l)=>t+logVolume(l),0);
    const phase=PROGRAM[logs[0].phase]?.name||'';
    const body=logs.map(l=>{
      const sets=l.sets.map((st,i)=>`<span class="setchip">${st.w?fmtNum(st.w)+'kg':''}${st.w&&st.r?'×':''}${st.r?st.r:(st.w?'':'–')}</span>`).join('');
      const e=bestSet(l.sets);
      return `<div class="sx">
        <div class="sx-top"><b>${esc(l.exName)}</b>${e&&e.e1rm?`<span class="e1rm">~${e.e1rm}kg 1RM</span>`:''}</div>
        <div class="sx-sets">${sets}</div>
        ${l.note?`<div class="sx-note">“${esc(l.note)}”</div>`:''}
      </div>`;
    }).join('');
    openSheet({ full:true, title: fmtDateLong(date),
      body: `<div class="sess-sum"><span>${esc(phase)}</span><span>${logs.length} hareket</span><span>${fmtNum(vol)} kg</span></div>${body}`,
    });
  }

  // ---------- by exercise ----------
  function renderExercises(){
    const body=$('#histBody');
    // distinct exercises that have logs, most-recent first
    const map=new Map();
    [...State.logs].sort((a,b)=>b.ts-a.ts).forEach(l=>{ if(!map.has(l.exName)) map.set(l.exName,l); });
    const list=[...map.entries()];
    if(!list.length){ body.innerHTML=emptyState('Henüz kayıt yok.','Bir hareketi tamamladığında burada ilerlemeni göreceksin.'); return; }
    body.innerHTML=`<div class="exhist-list">${list.map(([name,last])=>{
      const hist=Store.historyForExercise(name);
      const t=topSet(last.sets);
      const spark=sparkline(hist.map(h=>{ const ts=topSet(h.sets); return ts?ts.w:null; }).filter(v=>v!=null));
      return `<button class="exh" data-ex="${esc(name)}">
        <div class="exh-main"><div class="exh-name">${esc(name)}</div>
          <div class="exh-sub">${hist.length} kayıt · son ${esc(fmtDate(last.date))}${t?` · ${fmtNum(t.w)}kg×${t.r||'–'}`:''}</div></div>
        ${spark||''}
        <div class="chev">›</div>
      </button>`;
    }).join('')}</div>`;
    body.querySelectorAll('[data-ex]').forEach(b=> b.onclick=()=>showExercise(b.dataset.ex));
  }

  function exMetric(){ return State.ui.exMetric || 'top'; }

  function showExercise(name){
    const hist=Store.historyForExercise(name);
    const hasW = hist.some(h=>h.sets.some(s=>s.w!=null));
    const maxW=Math.max(0,...hist.flatMap(h=>h.sets.map(s=>s.w||0)));
    const max1=Math.max(0,...hist.map(h=>{const b=bestSet(h.sets);return b?b.e1rm:0;}));
    const totVol=hist.reduce((t,h)=>t+logVolume(h),0);
    const bestReps=Math.max(0,...hist.flatMap(h=>h.sets.map(s=>s.r||0)));

    // available chart lenses (weight-based, or rep/time fallback for bodyweight moves)
    const metrics = hasW ? {
      top:  { label:'En ağır set', cap:'En ağır set — kg', val:h=>{ const t=topSet(h.sets); return t?t.w:null; } },
      e1rm: { label:'Tahmini 1RM', cap:'Tahmini 1RM — kg', val:h=>{ const b=bestSet(h.sets); return b?(b.e1rm||b.w):null; } },
      vol:  { label:'Hacim',       cap:'Toplam hacim — kg', val:h=>logVolume(h)||null },
    } : {
      rep:  { label:'En iyi', cap:'En iyi — tekrar/süre', val:h=>Math.max(0,...h.sets.map(s=>s.r||0))||null },
    };
    if(!metrics[exMetric()]) State.ui.exMetric = Object.keys(metrics)[0];

    const rows=[...hist].reverse().map(h=>{
      const t=topSet(h.sets);
      const sets=h.sets.map(st=>{
        const isTop = t && st.w!=null && st.w===t.w && (st.r||0)===(t.r||0);
        return `<span class="setchip${isTop?' top':''}">${st.w?fmtNum(st.w)+'kg':''}${st.w&&st.r?'×':''}${st.r?st.r:(st.w?'':'–')}</span>`;
      }).join('');
      return `<div class="eh-row"><div class="eh-date">${esc(fmtDate(h.date))}</div><div class="eh-sets">${sets}</div></div>`;
    }).join('');

    const statHTML = hasW
      ? `<div class="estat"><b>${fmtNum(maxW)}</b><span>en ağır kg</span></div>
         <div class="estat"><b>${max1||'–'}</b><span>tahmini 1RM</span></div>
         <div class="estat"><b>${fmtNum(totVol)}</b><span>toplam kg</span></div>`
      : `<div class="estat"><b>${hist.length}</b><span>kayıt</span></div>
         <div class="estat"><b>${bestReps||'–'}</b><span>en iyi</span></div>
         <div class="estat"><b>${esc(fmtDate(hist[hist.length-1].date))}</b><span>son</span></div>`;

    const seg = Object.keys(metrics).length>1
      ? `<div class="seg sm chart-seg">${Object.entries(metrics).map(([k,m])=>`<button class="seg-b${k===exMetric()?' on':''}" data-em="${k}">${esc(m.label)}</button>`).join('')}</div>` : '';

    const body = el(`<div>
      <div class="ex-stats">${statHTML}</div>
      <div class="chart-title">İlerleme</div>
      ${seg}
      <div class="chart-box" id="exChart"></div>
      <div class="chart-cap" id="exCap"></div>
      <div class="chart-title">Tüm kayıtlar</div>
      <div class="eh-list">${rows}</div>
    </div>`);

    function paint(){
      const m=metrics[exMetric()];
      const series=hist.map(h=>({label:fmtDate(h.date), value:m.val(h)}));
      body.querySelector('#exChart').innerHTML=lineChart(series);
      body.querySelector('#exCap').textContent=m.cap+' · '+series.filter(s=>s.value!=null).length+' ölçüm';
    }

    openSheet({ full:true, title:name, body });
    body.querySelectorAll('[data-em]').forEach(b=> b.onclick=()=>{ State.ui.exMetric=b.dataset.em; body.querySelectorAll('[data-em]').forEach(x=>x.classList.toggle('on',x===b)); paint(); });
    paint();
  }

  function emptyState(t,s){ return `<div class="empty"><div class="empty-ic">⊘</div><p class="empty-t">${esc(t)}</p><p class="empty-s">${esc(s)}</p></div>`; }

  return { render };
})();
