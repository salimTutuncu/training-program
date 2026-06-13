/* ============================================================
   DeFi Anabolik — Profile: body metrics, charts, settings,
   backup / restore
   ============================================================ */

const METRIC_FIELDS = [
  {k:'weight', label:'Kilo',   unit:'kg'},
  {k:'bodyfat',label:'Yağ',    unit:'%'},
  {k:'waist',  label:'Bel',    unit:'cm'},
  {k:'chest',  label:'Göğüs',  unit:'cm'},
  {k:'arm',    label:'Kol',    unit:'cm'},
  {k:'thigh',  label:'Bacak',  unit:'cm'},
];

const Profile = (() => {

  function chartField(){ return State.ui.metricField || 'weight'; }

  function latest(k){ for(let i=State.metrics.length-1;i>=0;i--){ if(State.metrics[i][k]!=null) return State.metrics[i]; } return null; }
  function deltaOf(k){
    const withK=State.metrics.filter(m=>m[k]!=null);
    if(withK.length<2) return null;
    return withK[withK.length-1][k]-withK[withK.length-2][k];
  }

  function render(){
    const view=$('#view');
    const wEntry=latest('weight'), fEntry=latest('bodyfat');
    const wd=deltaOf('weight'), fd=deltaOf('bodyfat');
    const field=chartField();
    const fmeta=METRIC_FIELDS.find(f=>f.k===field);
    const series=State.metrics.filter(m=>m[field]!=null).map(m=>({label:fmtDate(m.date), value:m[field]}));
    const photos=State.metrics.filter(m=>m.photo).slice().reverse();

    view.innerHTML=`
      <div class="topbar"><div><div class="kicker">Vücut Takibi</div><h1 class="h1">Profil</h1></div>
        <button class="icon-btn" id="openSettings" aria-label="Ayarlar">⚙</button></div>

      <div class="stat-row">
        <div class="bigstat"><span class="bs-lab">Kilo</span><b>${wEntry?fmtNum(wEntry.weight):'–'}<i>kg</i></b>${wd!=null?`<span class="bs-d ${wd<=0?'down':'up'}">${wd>0?'+':''}${fmtNum(wd)}</span>`:''}</div>
        <div class="bigstat"><span class="bs-lab">Yağ oranı</span><b>${fEntry?fmtNum(fEntry.bodyfat):'–'}<i>%</i></b>${fd!=null?`<span class="bs-d ${fd<=0?'down':'up'}">${fd>0?'+':''}${fmtNum(fd)}</span>`:''}</div>
      </div>

      <button class="cta" id="addMetric">+ Ölçüm Ekle</button>

      <div class="card">
        <div class="metric-chips">${METRIC_FIELDS.map(f=>`<button class="mchip${f.k===field?' on':''}" data-f="${f.k}">${esc(f.label)}</button>`).join('')}</div>
        <div class="chart-box">${lineChart(series,{})}</div>
        <div class="chart-cap">${esc(fmeta.label)} (${fmeta.unit}) · ${series.length} ölçüm</div>
      </div>

      ${photos.length?`<div class="sec-h">İlerleme fotoğrafları</div>
        <div class="photo-grid">${photos.map(m=>`<button class="photo-th" data-photo="${m.id}"><img src="${m.photo}" alt=""><span>${esc(fmtDate(m.date))}</span></button>`).join('')}</div>`:''}

      <div class="sec-h">Ölçüm geçmişi</div>
      <div class="metric-list">${renderMetricList()}</div>
    `;

    view.querySelector('#openSettings').onclick=openSettings;
    view.querySelector('#addMetric').onclick=()=>metricForm();
    view.querySelectorAll('[data-f]').forEach(b=> b.onclick=()=>{ State.ui.metricField=b.dataset.f; render(); });
    view.querySelectorAll('[data-photo]').forEach(b=> b.onclick=()=>{ const m=State.metrics.find(x=>x.id===b.dataset.photo); openSheet({title:fmtDateLong(m.date),body:`<img class="photo-full" src="${m.photo}" alt="">`}); });
    view.querySelectorAll('[data-edit]').forEach(b=> b.onclick=()=>{ const m=State.metrics.find(x=>x.id===b.dataset.edit); metricForm(m); });
  }

  function renderMetricList(){
    if(!State.metrics.length) return `<div class="empty sm"><p class="empty-s">Henüz ölçüm yok. Kilonu ve yağ oranını ekleyerek başla.</p></div>`;
    return [...State.metrics].reverse().map(m=>{
      const vals=METRIC_FIELDS.filter(f=>m[f.k]!=null).map(f=>`<span class="mv">${esc(f.label)} <b>${fmtNum(m[f.k])}${f.unit}</b></span>`).join('');
      return `<button class="metric-row" data-edit="${m.id}">
        <div class="mr-date">${esc(fmtDate(m.date))}${m.photo?' 📷':''}</div>
        <div class="mr-vals">${vals||'<span class="muted">—</span>'}</div>
      </button>`;
    }).join('');
  }

  // ---------- add / edit metric ----------
  function metricForm(existing){
    const m = existing || { id:todayStr(), date:todayStr() };
    const form=el(`<div class="mform">
      <label class="fld"><span>Tarih</span><input type="date" id="m-date" value="${m.date}"></label>
      <div class="fld-grid">
        ${METRIC_FIELDS.map(f=>`<label class="fld"><span>${esc(f.label)} (${f.unit})</span>
          <input type="number" inputmode="decimal" step="0.1" data-k="${f.k}" placeholder="–" value="${m[f.k]!=null?m[f.k]:''}"></label>`).join('')}
      </div>
      <label class="fld"><span>Not</span><input type="text" id="m-note" placeholder="opsiyonel" value="${m.note?esc(m.note):''}"></label>
      <label class="fld photo-fld"><span>Fotoğraf</span>
        <div class="photo-pick">${m.photo?`<img src="${m.photo}" class="photo-prev">`:''}<input type="file" id="m-photo" accept="image/*"><button type="button" class="btn ghost" id="pickPhoto">${m.photo?'Değiştir':'Ekle'}</button>${m.photo?'<button type="button" class="btn ghost" id="rmPhoto">Kaldır</button>':''}</div>
      </label>
    </div>`);
    let photoData = m.photo||null;
    const foot=el(`<div class="btn-row">${existing?'<button class="btn danger" id="delM">Sil</button>':''}<button class="btn solid wide" id="saveM">Kaydet</button></div>`);
    const sheet=openSheet({title: existing?'Ölçümü düzenle':'Yeni ölçüm', body:form, footer:foot, full:true});

    const fileInp=form.querySelector('#m-photo');
    form.querySelector('#pickPhoto').onclick=()=>fileInp.click();
    const rm=form.querySelector('#rmPhoto'); if(rm) rm.onclick=()=>{ photoData=null; const p=form.querySelector('.photo-prev'); if(p)p.remove(); rm.remove(); };
    fileInp.onchange=async()=>{ const f=fileInp.files[0]; if(!f) return; photoData=await compressImage(f); let p=form.querySelector('.photo-prev'); if(!p){ p=el('<img class="photo-prev">'); form.querySelector('.photo-pick').prepend(p);} p.src=photoData; };

    foot.querySelector('#saveM').onclick=async()=>{
      const rec={ id:'', date: form.querySelector('#m-date').value||todayStr(), ts:Date.now(), note:form.querySelector('#m-note').value.trim() };
      rec.id=rec.date;
      let any=false;
      form.querySelectorAll('[data-k]').forEach(inp=>{ const v=inp.value; if(v!==''){ rec[inp.dataset.k]=parseFloat(v); any=true; } });
      if(photoData){ rec.photo=photoData; any=true; }
      if(!any){ toast('En az bir değer gir'); return; }
      if(existing && existing.id!==rec.id) await Store.deleteMetric(existing.id);
      await Store.saveMetric(rec);
      sheet.close(); render(); App.refreshChrome(); toast('Ölçüm kaydedildi','ok');
    };
    const del=foot.querySelector('#delM');
    if(del) del.onclick=async()=>{ const ok=await confirmSheet('Bu ölçüm silinsin mi?',{okText:'Sil',danger:true}); if(!ok)return; await Store.deleteMetric(existing.id); closeSheet(); render(); App.refreshChrome(); toast('Silindi'); };
  }

  // ---------- settings ----------
  function openSettings(){
    const s=State.settings;
    const body=el(`<div class="settings">
      <label class="fld"><span>Adın</span><input type="text" id="s-name" placeholder="(opsiyonel)" value="${esc(s.name||'')}"></label>

      <div class="set-group"><div class="sg-h">Görünüm</div>
        <div class="opt-row"><span>Tema</span>
          <div class="seg sm" id="s-theme">
            ${['dark','light','system'].map(t=>`<button class="seg-b${s.theme===t?' on':''}" data-t="${t}">${({dark:'Koyu',light:'Açık',system:'Sistem'})[t]}</button>`).join('')}
          </div></div>
        <div class="opt-row"><span>Vurgu rengi</span>
          <div class="accent-row" id="s-accent">
            ${Object.entries(ACCENTS).map(([k,v])=>`<button class="acc-sw${s.accent===k?' on':''}" data-a="${k}" style="background:${v.c}"></button>`).join('')}
          </div></div>
      </div>

      <div class="set-group"><div class="sg-h">Dinlenme zamanlayıcısı</div>
        <label class="opt-row"><span>Bitince ses</span><input type="checkbox" class="sw" id="s-sound" ${s.sound?'checked':''}></label>
        <label class="opt-row"><span>Bitince titreşim</span><input type="checkbox" class="sw" id="s-vibrate" ${s.vibrate?'checked':''}></label>
      </div>

      <div class="set-group"><div class="sg-h">Hatırlatma</div>
        <label class="opt-row"><span>Antrenman hatırlatması</span><input type="checkbox" class="sw" id="s-reminder" ${s.reminder?'checked':''}></label>
        <p class="hint">Uzun süre antrenman yapmazsan, uygulamayı açtığında nazikçe hatırlatır.</p>
      </div>

      <div class="set-group"><div class="sg-h">Veri</div>
        <button class="btn ghost wide mb" id="s-export">⤓ Yedek Al (JSON)</button>
        <button class="btn ghost wide mb" id="s-import">⤒ Yedeği Geri Yükle</button>
        <input type="file" id="s-file" accept="application/json,.json" hidden>
        <button class="btn danger wide" id="s-wipe">Tüm Veriyi Sil</button>
        <p class="hint">${State.logs.length} kayıt · ${State.metrics.length} ölçüm. Yedeğini düzenli al — tarayıcı belleği temizlenirse veriler silinebilir.</p>
      </div>
    </div>`);
    openSheet({title:'Ayarlar', body, full:true});

    body.querySelector('#s-name').oninput=e=>{ s.name=e.target.value; Store.saveSettings(); };
    body.querySelectorAll('#s-theme [data-t]').forEach(b=> b.onclick=()=>{ s.theme=b.dataset.t; Store.saveSettings(); App.applyTheme(); body.querySelectorAll('#s-theme .seg-b').forEach(x=>x.classList.toggle('on',x===b)); });
    body.querySelectorAll('#s-accent [data-a]').forEach(b=> b.onclick=()=>{ s.accent=b.dataset.a; Store.saveSettings(); App.applyTheme(); body.querySelectorAll('.acc-sw').forEach(x=>x.classList.toggle('on',x===b)); });
    body.querySelector('#s-sound').onchange=e=>{ s.sound=e.target.checked; Store.saveSettings(); };
    body.querySelector('#s-vibrate').onchange=e=>{ s.vibrate=e.target.checked; Store.saveSettings(); if(e.target.checked) buzz(30); };
    body.querySelector('#s-reminder').onchange=async e=>{
      if(e.target.checked && 'Notification' in window){ const p=await Notification.requestPermission(); if(p!=='granted'){ e.target.checked=false; toast('Bildirim izni verilmedi'); return; } }
      s.reminder=e.target.checked; Store.saveSettings();
    };
    body.querySelector('#s-export').onclick=exportData;
    body.querySelector('#s-import').onclick=()=>body.querySelector('#s-file').click();
    body.querySelector('#s-file').onchange=importData;
    body.querySelector('#s-wipe').onclick=wipeData;
  }

  async function exportData(){
    const data=await Store.exportAll();
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob); const a=document.createElement('a');
    a.href=url; a.download=`defi-anabolik-yedek-${todayStr()}.json`; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast('Yedek indirildi','ok');
  }
  async function importData(e){
    const f=e.target.files[0]; if(!f) return;
    try{
      const obj=JSON.parse(await f.text());
      const ok=await confirmSheet('Mevcut tüm veriler bu yedekle değiştirilecek. Devam edilsin mi?',{okText:'Geri Yükle',danger:true});
      if(!ok) return;
      await Store.importAll(obj);
      closeSheet(); App.applyTheme(); App.go('profile'); App.refreshChrome(); toast('Yedek geri yüklendi','ok');
    }catch(err){ toast('Dosya okunamadı: '+err.message); }
    e.target.value='';
  }
  async function wipeData(){
    const ok=await confirmSheet('TÜM antrenman ve ölçüm verisi kalıcı olarak silinecek. Emin misin?',{okText:'Hepsini Sil',danger:true});
    if(!ok) return;
    await Store.wipeAll(); closeSheet(); App.applyTheme(); App.go('profile'); App.refreshChrome(); toast('Tüm veri silindi');
  }

  // compress an image file to a reasonable dataURL
  function compressImage(file){
    return new Promise((res)=>{
      const img=new Image(); const url=URL.createObjectURL(file);
      img.onload=()=>{
        const max=900; let {width:w,height:h}=img;
        if(w>h && w>max){ h=h*max/w; w=max; } else if(h>max){ w=w*max/h; h=max; }
        const c=document.createElement('canvas'); c.width=w; c.height=h;
        c.getContext('2d').drawImage(img,0,0,w,h);
        URL.revokeObjectURL(url);
        res(c.toDataURL('image/jpeg',0.72));
      };
      img.onerror=()=>res(null);
      img.src=url;
    });
  }

  return { render };
})();
