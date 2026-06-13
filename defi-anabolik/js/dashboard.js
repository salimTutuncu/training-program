/* ============================================================
   DeFi Anabolik — Dashboard (Özet)
   ============================================================ */

const Dashboard = (() => {

  function weekStart(){ const d=new Date(); const day=(d.getDay()+6)%7; d.setHours(0,0,0,0); d.setDate(d.getDate()-day); return d; }
  function workoutsThisWeek(){
    const ws=weekStart(); const dates=[...new Set(State.logs.map(l=>l.date))];
    return dates.filter(ds=> parseDate(ds)>=ws).length;
  }
  function lastSession(){
    const dates=sessionDates(); return dates.length?dates[0]:null;
  }

  function render(){
    const view=$('#view');
    const s=State.settings;
    const hr=new Date().getHours();
    const greet = hr<6?'İyi geceler':hr<12?'Günaydın':hr<18?'Tünaydın':'İyi akşamlar';
    const name = s.name? ', '+s.name : '';
    const streak=currentStreak();
    const active=State.active;
    const phaseKey = active?active.phase:(s.lastPhase||'f1');
    const ph=PROGRAM[phaseKey];
    const last=lastSession();
    const wEntry=(()=>{ for(let i=State.metrics.length-1;i>=0;i--) if(State.metrics[i].weight!=null) return State.metrics[i]; return null; })();
    const wSeries=State.metrics.filter(m=>m.weight!=null).map(m=>m.weight);
    const wDelta=(()=>{ const a=State.metrics.filter(m=>m.weight!=null); return a.length>1? a[a.length-1].weight-a[a.length-2].weight : null; })();
    const wkCount=workoutsThisWeek();

    view.innerHTML=`
      <div class="dash-hero">
        <div class="dh-top">
          <div><div class="kicker">${esc(greet)}${esc(name)}</div>
            <h1 class="h1">DeFi <span class="accent">Anabolik</span></h1></div>
          ${streak>0?`<div class="streak"><span class="fl">🔥</span><b>${streak}</b><span class="sl">gün</span></div>`:''}
        </div>
        <div class="dh-phase">
          <div><span class="dh-plab">${active?'Devam eden antrenman':'Sıradaki faz'}</span>
            <div class="dh-pname">${esc(ph.name)} · ${esc(active?PROGRAM[active.phase].days[active.dayIdx].n:ph.days[0].n)}</div>
            <div class="dh-motto">"${esc(ph.motto)}" · ${esc(ph.week)}</div></div>
        </div>
        <button class="cta hero" id="goWorkout">${active?'Antrenmana Devam Et ▶':'Antrenmana Başla ▶'}</button>
      </div>

      <div class="dash-stats">
        <div class="dstat"><b>${wkCount}</b><span>bu hafta</span></div>
        <div class="dstat"><b>${streak}</b><span>seri (gün)</span></div>
        <div class="dstat"><b>${fmtNum(Math.round(totalVolume()/1000))}<i>t</i></b><span>toplam hacim</span></div>
      </div>

      ${last?`<button class="card tap-card" id="lastCard">
        <div class="cardrow"><span class="ctitle">Son antrenman</span><span class="cmore">${esc(fmtDate(last[0]))} ›</span></div>
        <div class="ls-body"><b>${esc(PROGRAM[last[1][0].phase]?.name||'')}</b> · ${last[1].length} hareket · ${fmtNum(last[1].reduce((t,l)=>t+logVolume(l),0))} kg</div>
        <div class="ls-ex">${esc(last[1].map(l=>l.exName).slice(0,4).join(' · '))}</div>
      </button>`:`<div class="card"><div class="ls-empty">İlk antrenmanını kaydet — geçmişin burada birikecek. 💪</div></div>`}

      <button class="card tap-card" id="weightCard">
        <div class="cardrow"><span class="ctitle">Kilo trendi</span><span class="cmore">Profil ›</span></div>
        <div class="wt-body">
          <div class="wt-val"><b>${wEntry?fmtNum(wEntry.weight):'–'}</b><i>kg</i>${wDelta!=null?`<span class="bs-d ${wDelta<=0?'down':'up'}">${wDelta>0?'+':''}${fmtNum(wDelta)}</span>`:''}</div>
          ${wSeries.length>1?sparkline(wSeries):'<span class="muted sm">ölçüm ekleyince trend görünür</span>'}
        </div>
      </button>
    `;

    view.querySelector('#goWorkout').onclick=()=>{
      if(active){ State.ui.prog={phase:active.phase,dayIdx:active.dayIdx}; }
      else { State.ui.prog={phase:phaseKey,dayIdx:0}; }
      App.go('program');
    };
    const lc=view.querySelector('#lastCard'); if(lc) lc.onclick=()=>{ State.ui.histMode='session'; App.go('history'); };
    view.querySelector('#weightCard').onclick=()=>App.go('profile');
  }

  return { render };
})();
