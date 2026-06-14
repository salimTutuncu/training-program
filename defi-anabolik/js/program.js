/* ============================================================
   DeFi Anabolik — Program / workout-logging view
   ============================================================ */

const Program = (() => {

  function sel(){
    if(!State.ui.prog){
      const a = State.active;
      State.ui.prog = a ? {phase:a.phase, dayIdx:a.dayIdx}
                        : {phase: State.settings.lastPhase || 'f1', dayIdx:0};
    }
    return State.ui.prog;
  }

  // group exercises so SS-A/SS-B pairs render as one superset block
  function grouped(day){
    const out=[]; let cur=null;
    day.ex.forEach((row,idx)=>{
      const tag = ssTagOf(row[0]);
      if(tag==='A'){ cur={ss:true, items:[{row,idx}]}; out.push(cur); }
      else if(tag==='B' && cur && cur.ss){ cur.items.push({row,idx}); }
      else { cur=null; out.push({ss:false, items:[{row,idx}]}); }
    });
    return out;
  }

  function render(){
    const s=sel();
    const ph=PROGRAM[s.phase];
    if(s.dayIdx>=ph.days.length) s.dayIdx=0;
    const day=ph.days[s.dayIdx];
    const active = State.active && State.active.phase===s.phase && State.active.dayIdx===s.dayIdx ? State.active : null;

    const view=$('#view');
    const phasePills = PHASE_KEYS.map(k=>`<button class="pill${k===s.phase?' on':''}" data-phase="${k}">${esc(PROGRAM[k].name)}</button>`).join('');
    const dayTabs = ph.days.length>1
      ? `<div class="daytabs">${ph.days.map((d,i)=>`<button class="dtab${i===s.dayIdx?' on':''}" data-day="${i}">${esc(d.n)}</button>`).join('')}</div>` : '';

    // progress
    let doneCt=0; if(active) day.ex.forEach(r=>{ if(isExDone(r[0])) doneCt++; });
    const total=day.ex.length;
    const pct = total? Math.round(doneCt/total*100):0;

    view.innerHTML = `
      <div class="topbar">
        <div>
          <div class="kicker">${esc(ph.week)} · "${esc(ph.motto)}"</div>
          <h1 class="h1">${esc(ph.name)}</h1>
        </div>
        <button class="icon-btn" id="phaseInfo" aria-label="Faz bilgisi">ⓘ</button>
      </div>
      <div class="pillrow">${phasePills}</div>
      ${dayTabs}

      <div class="prog-head">
        <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
        <span class="prog-txt">${active?`${doneCt}/${total} hareket`:'Hazır'}</span>
      </div>

      ${active ? `<div class="session-bar">
          <span class="dot live"></span> Antrenman sürüyor · ${fmtDate(active.date)}
          <button class="link-btn" id="resetDay">Günü sıfırla</button>
        </div>` : `<button class="cta" id="startBtn">▶ Antrenmanı Başlat</button>`}

      <div id="exlist" class="exlist">${grouped(day).map(g=>renderGroup(g,s)).join('')}</div>

      ${active ? `<button class="cta finish" id="finishBtn">Antrenmanı Bitir & Kaydet</button>` : ''}
      <div class="foot-note">Videolar: <a href="https://www.youtube.com/@dersimizfitness" target="_blank" rel="noopener">Dersimiz Fitness</a> · DeFi Anabolik © 2024</div>
    `;

    // reopen previously-open cards
    State.ui.openEx?.forEach(raw=>{ const c=view.querySelector(`.ex[data-raw="${cssEsc(raw)}"]`); if(c) c.classList.add('open'); });

    bind(view, s);
  }

  function renderGroup(g, s){
    const inner = g.items.map(it=>renderEx(it.row, it.idx, s)).join('');
    if(g.ss) return `<div class="ssblock"><div class="ss-label">SÜPERSET</div>${inner}</div>`;
    return inner;
  }

  function renderEx(row, idx, s){
    const [rawName,reps,vid]=row;
    const tag=ssTagOf(rawName);
    const name=cleanName(rawName);
    const cue=CUES[name]||{f:[],m:[],t:''};
    const metric=isMetric(reps);
    const active = State.active && State.active.phase===s.phase && State.active.dayIdx===s.dayIdx ? State.active : null;
    const ex = active ? active.ex[rawName] : null;
    const ns=setCount(reps);
    const done = active ? isExDone(rawName) : false;
    const prog = active ? exProgress(rawName) : {done:0,total:ns};

    const last = Store.lastForExercise(name, active?active.date:null);
    let lastPill='';
    if(last){
      const parts=last.sets.map(st=> st.w?`${fmtNum(st.w)}${st.r?'×'+st.r:''}`:(st.r?st.r:'–')).join(' · ');
      lastPill=`<span class="lastpill">${esc(parts)}</span>`;
    }

    const dots = Array.from({length:ns},(_,i)=>`<span class="pdot${ex&&ex.sets[i]&&ex.sets[i].done?' on':''}"></span>`).join('');

    return `<div class="ex${done?' done':''}" data-raw="${esc(rawName)}" data-vid="${esc(vid)}" data-name="${esc(name)}">
      <div class="ex-head" data-act="toggle">
        <div class="ex-num">${done?'✓':idx+1}</div>
        <div class="ex-main">
          <div class="ex-name">${esc(name)}${tag?`<span class="sschip">${tag}</span>`:''}</div>
          <div class="ex-sub"><span class="reps">${esc(reps)}</span>${lastPill?`<span class="sep">·</span>geçen ${lastPill}`:''}</div>
        </div>
        <div class="ex-dots">${dots}</div>
        <div class="chev">›</div>
      </div>
      <div class="ex-body">
        <div class="ex-actions">
          <button class="btn solid" data-act="video">▶ Videoyu izle</button>
          <button class="btn ghost" data-act="form">Form notları</button>
        </div>
        <div class="sets">
          <div class="set-hd"><span>Set</span><span>Kilo</span><span>${metric?'Süre/Adım':'Tekrar'}</span><span></span></div>
          ${Array.from({length:ns},(_,i)=>renderSetRow(rawName,i,metric,last,ex)).join('')}
        </div>
        <input class="ex-note" data-act="note" placeholder="Not (opsiyonel) — örn. son set zorladı" value="${ex?esc(ex.note||''):''}">
      </div>
    </div>`;
  }

  function renderSetRow(rawName,i,metric,last,ex){
    const sv = ex ? ex.sets[i] : {};
    const lp = last && last.sets[i] ? (last.sets[i].w?`${fmtNum(last.sets[i].w)}${last.sets[i].r?'×'+last.sets[i].r:''}`:(last.sets[i].r||'')) : '';
    return `<div class="setrow${sv&&sv.done?' done':''}" data-i="${i}">
      <span class="setno">${i+1}</span>
      <div class="inp${metric?' hide-kg':''}">
        <input type="text" inputmode="decimal" enterkeyhint="done" placeholder="kg" data-f="w" value="${sv&&sv.w!=null?sv.w:''}">
      </div>
      <div class="inp">
        <input type="number" inputmode="numeric" placeholder="${metric?'sn/adım':'tekrar'}" data-f="r" value="${sv&&sv.r!=null?sv.r:''}">
        ${lp?`<span class="ghost-last">${esc(lp)}</span>`:''}
      </div>
      <button class="set-tick" data-act="tick" aria-label="Seti tamamla">✓</button>
    </div>`;
  }

  // ---------- events ----------
  function bind(view, s){
    view.querySelectorAll('[data-phase]').forEach(b=> b.onclick=()=>{ s.phase=b.dataset.phase; s.dayIdx=0; State.settings.lastPhase=s.phase; Store.saveSettings(); State.ui.openEx=new Set(); render(); });
    view.querySelectorAll('[data-day]').forEach(b=> b.onclick=()=>{ s.dayIdx=+b.dataset.day; State.ui.openEx=new Set(); render(); });
    const info=view.querySelector('#phaseInfo'); if(info) info.onclick=()=>showPhaseInfo(s.phase);
    const start=view.querySelector('#startBtn'); if(start) start.onclick=()=>{ startWorkout(s.phase,s.dayIdx); render(); toast('Antrenman başladı — hadi bakalım! 💪','ok'); };
    const finish=view.querySelector('#finishBtn'); if(finish) finish.onclick=finishWorkout;
    const reset=view.querySelector('#resetDay'); if(reset) reset.onclick=resetDay;

    view.querySelectorAll('.ex').forEach(card=>{
      const raw=card.dataset.raw;
      card.querySelector('[data-act="toggle"]').onclick=()=>{
        card.classList.toggle('open');
        State.ui.openEx = State.ui.openEx||new Set();
        card.classList.contains('open')?State.ui.openEx.add(raw):State.ui.openEx.delete(raw);
      };
      card.querySelector('[data-act="video"]').onclick=e=>{ e.stopPropagation(); playVideo(card.dataset.vid, card.dataset.name); };
      card.querySelector('[data-act="form"]').onclick=e=>{ e.stopPropagation(); showForm(card.dataset.name); };
      const note=card.querySelector('[data-act="note"]');
      if(note) note.oninput=()=>{ ensureActive(s); State.active.ex[raw].note=note.value; Store.saveActive(); };

      card.querySelectorAll('.setrow').forEach(rowEl=>{
        const i=+rowEl.dataset.i;
        rowEl.querySelectorAll('input').forEach(inp=>{
          inp.oninput=()=>{
            ensureActive(s);
            const set=State.active.ex[raw].sets[i];
            const v=inp.value;
            set[inp.dataset.f] = v===''?null:(inp.dataset.f==='w'?parseDec(v):parseInt(v));
            Store.saveActive();
          };
        });
        rowEl.querySelector('[data-act="tick"]').onclick=()=> tickSet(card, raw, i, s);
      });
    });
  }

  function ensureActive(s){ if(!(State.active&&State.active.phase===s.phase&&State.active.dayIdx===s.dayIdx)) startWorkout(s.phase,s.dayIdx); }

  async function tickSet(card, raw, i, s){
    ensureActive(s);
    const set=State.active.ex[raw].sets[i];
    set.done=!set.done;
    // auto-fill reps with the rep input if empty? keep as-is.
    Store.saveActive();
    const wasDone=card.classList.contains('done');
    await syncExerciseLog(raw);
    // update DOM in place
    const rowEl=card.querySelector(`.setrow[data-i="${i}"]`);
    rowEl.classList.toggle('done', set.done);
    refreshCard(card, raw);
    if(set.done){ buzz(18); RestTimer.start(); }
    const nowDone=isExDone(raw);
    if(nowDone && !wasDone){ toast(`${card.dataset.name} kaydedildi ✓`,'ok'); buzz([30,40,30]); }
    App.refreshChrome();
  }

  function refreshCard(card, raw){
    const done=isExDone(raw);
    card.classList.toggle('done', done);
    const num=card.querySelector('.ex-num');
    num.textContent = done ? '✓' : ([...$('#exlist').querySelectorAll('.ex')].indexOf(card)+1);
    const ex=State.active.ex[raw];
    card.querySelectorAll('.pdot').forEach((d,i)=> d.classList.toggle('on', !!(ex.sets[i]&&ex.sets[i].done)));
    // progress bar
    const s=sel(); const day=PROGRAM[s.phase].days[s.dayIdx];
    let dc=0; day.ex.forEach(r=>{ if(isExDone(r[0])) dc++; });
    const fill=$('.prog-fill'), txt=$('.prog-txt');
    if(fill) fill.style.width=Math.round(dc/day.ex.length*100)+'%';
    if(txt) txt.textContent=`${dc}/${day.ex.length} hareket`;
  }

  function showForm(name){
    const cue=CUES[name]||{f:[],m:[],t:''};
    let h='';
    if(cue.b) h+=`<p class="form-tag">${esc(cue.b)}</p>`;
    if(cue.f&&cue.f.length){ h+=`<h4 class="form-h ok"><span class="ic ok">✓</span>Forma dikkat</h4><ul class="form-ul">${cue.f.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`; }
    if(cue.m&&cue.m.length){ h+=`<h4 class="form-h bad"><span class="ic bad">✕</span>Sık yapılan hatalar</h4><ul class="form-ul bad">${cue.m.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`; }
    if(cue.t) h+=`<div class="tempo"><b>⏱ Nefes & tempo:</b> ${esc(cue.t)}</div>`;
    if(!h) h='<p class="muted">Bu hareket için not yok.</p>';
    openSheet({title:name, body:h});
  }

  function showPhaseInfo(k){
    const ph=PROGRAM[k];
    openSheet({title:`${ph.name} — ${ph.week}`, body:`
      <p class="phase-motto">"${esc(ph.motto)}"</p>
      <div class="meta-grid">
        <div><span class="ml">Amaç</span>${esc(ph.goal)}</div>
        <div><span class="ml">Beklenti</span>${esc(ph.expect)}</div>
        <div><span class="ml">Sıklık</span>${esc(ph.freq)}</div>
        <div><span class="ml">Dinlenme</span>${esc(ph.restText)}</div>
      </div>`});
  }

  async function resetDay(){
    const ok=await confirmSheet('Bu günün girilen kiloları ve işaretleri silinsin mi? (Geçmiş kayıtları korunur)',{okText:'Sıfırla',danger:true});
    if(!ok) return;
    const s=sel(); const a=State.active;
    if(a){
      const prefix=`${a.date}|${a.phase}|${a.dayIdx}|`;
      for(const l of State.logs.filter(l=>l.id.startsWith(prefix))) await Store.removeLog(l.id);
    }
    State.active=newActive(s.phase,s.dayIdx); Store.saveActive();
    render(); App.refreshChrome(); toast('Gün sıfırlandı');
  }

  function finishWorkout(){
    const a=State.active; if(!a) return;
    const day=PROGRAM[a.phase].days[a.dayIdx];
    let dc=0,vol=0; day.ex.forEach(r=>{ if(isExDone(r[0])){ dc++; vol+=logVolume({sets:a.ex[r[0]].sets}); } });

    if(dc===0){ // nothing logged → nothing to back up
      confirmSheet('Hiç hareket tamamlanmadı. Yine de bitirelim mi?',{okText:'Bitir'})
        .then(ok=>{ if(ok) doFinish('Antrenman kapatıldı'); });
      return;
    }

    // auto-backup prompt: one tap saves a fresh snapshot via the share sheet
    const foot=el(`<div class="btn-row" style="flex-direction:column;gap:8px">
      <button class="btn solid wide" id="finBak">Bitir & Yedekle</button>
      <button class="btn ghost wide" id="finOnly">Sadece bitir</button>
    </div>`);
    const sh=openSheet({
      title:'Antrenman tamam 🔥',
      body:`<p class="confirm-msg">${dc} hareket · ${fmtNum(vol)} kg hacim kaydedildi.<br><span class="muted">Verini yedekleyip güvene al — iCloud/Dosyalar'a kaydedebilirsin.</span></p>`,
      footer:foot
    });
    // call backupNow() FIRST so navigator.share keeps the tap's user-gesture
    foot.querySelector('#finBak').onclick=async()=>{
      const r=await backupNow();
      sh.close(); doFinish('Geçmişe kaydedildi 🔥');
      if(r==='shared') toast('Yedek paylaşıldı ✓','ok');
      else if(r==='downloaded') toast('Yedek indirildi ✓','ok');
      else if(r==='error') toast('Yedek alınamadı — Ayarlar’dan tekrar dene');
    };
    foot.querySelector('#finOnly').onclick=()=>{ sh.close(); doFinish('Geçmişe kaydedildi 🔥'); };
  }

  async function doFinish(msg){
    await Store.clearActive();
    RestTimer.stop(); buzz([40,60,40]);
    App.go('history'); App.refreshChrome();
    toast(msg,'ok');
  }

  return { render, sel };
})();

// css-safe attribute selector
function cssEsc(s){ return String(s).replace(/"/g,'\\"'); }
