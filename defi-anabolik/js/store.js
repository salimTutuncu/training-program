/* ============================================================
   DeFi Anabolik — IndexedDB storage layer + app state
   Stores:  kv (settings, active workout) · logs (completed
   exercise records) · metrics (body tracking)
   ============================================================ */

const DB_NAME = 'defi_anabolik';
const DB_VER  = 1;

// ---------- date helpers ----------
function todayStr(d){
  d = d || new Date();
  const z = n => String(n).padStart(2,'0');
  return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
}
function parseDate(s){ const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); }
const TR_MONTHS = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const TR_DAYS   = ['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
function fmtDate(s){ const d=parseDate(s); return d.getDate()+' '+TR_MONTHS[d.getMonth()]; }
function fmtDateLong(s){ const d=parseDate(s); return d.getDate()+' '+TR_MONTHS[d.getMonth()]+' '+d.getFullYear()+', '+TR_DAYS[d.getDay()]; }

// ---------- global app state ----------
const State = {
  settings: { theme:'dark', accent:'red', sound:true, vibrate:true, reminder:false, name:'' },
  active: null,      // current in-progress workout
  logs: [],          // all completed exercise records
  metrics: [],       // all body-metric entries
};

const DEFAULT_SETTINGS = Object.assign({}, State.settings);

// ---------- IDB plumbing ----------
const Store = (() => {
  let db = null;

  function open(){
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = e => {
        const d = e.target.result;
        if(!d.objectStoreNames.contains('kv'))      d.createObjectStore('kv', {keyPath:'k'});
        if(!d.objectStoreNames.contains('logs')){
          const s = d.createObjectStore('logs', {keyPath:'id'});
          s.createIndex('exName','exName',{unique:false});
          s.createIndex('date','date',{unique:false});
          s.createIndex('ts','ts',{unique:false});
        }
        if(!d.objectStoreNames.contains('metrics')){
          const m = d.createObjectStore('metrics', {keyPath:'id'});
          m.createIndex('date','date',{unique:false});
          m.createIndex('ts','ts',{unique:false});
        }
      };
      req.onsuccess = e => { db = e.target.result; resolve(db); };
      req.onerror = () => reject(req.error);
    });
  }

  function tx(store, mode){ return db.transaction(store, mode).objectStore(store); }
  function reqP(r){ return new Promise((res,rej)=>{ r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
  function getAll(store){ return reqP(tx(store,'readonly').getAll()); }
  function put(store,val){ return reqP(tx(store,'readwrite').put(val)); }
  function del(store,key){ return reqP(tx(store,'readwrite').delete(key)); }
  function clear(store){ return reqP(tx(store,'readwrite').clear()); }

  // ---------- init ----------
  async function init(){
    await open();
    const kv = await getAll('kv');
    const map = {}; kv.forEach(r => map[r.k] = r.v);
    if(map.settings) State.settings = Object.assign({}, DEFAULT_SETTINGS, map.settings);
    State.active  = map.active || null;
    State.logs    = (await getAll('logs')).sort((a,b)=>a.ts-b.ts);
    State.metrics = (await getAll('metrics')).sort((a,b)=> a.date<b.date?-1: a.date>b.date?1:0);
  }

  // ---------- settings ----------
  function saveSettings(){ return put('kv',{k:'settings', v:State.settings}); }

  // ---------- active workout ----------
  let saveT = null;
  function saveActive(){
    clearTimeout(saveT);
    saveT = setTimeout(()=>{ put('kv',{k:'active', v:State.active}); }, 120);
  }
  function clearActive(){ State.active = null; return del('kv','active'); }

  // ---------- logs (completed exercise records) ----------
  async function commitLog(rec){
    const i = State.logs.findIndex(l=>l.id===rec.id);
    if(i>=0) State.logs[i]=rec; else State.logs.push(rec);
    State.logs.sort((a,b)=>a.ts-b.ts);
    await put('logs',rec);
  }
  async function removeLog(id){
    State.logs = State.logs.filter(l=>l.id!==id);
    await del('logs',id);
  }
  // most recent record for an exercise (clean name), optionally before a date
  function lastForExercise(name, beforeDate){
    let best=null;
    for(const l of State.logs){
      if(l.exName!==name) continue;
      if(beforeDate && l.date>=beforeDate) continue;
      if(!best || l.ts>best.ts) best=l;
    }
    return best;
  }
  function historyForExercise(name){
    return State.logs.filter(l=>l.exName===name).sort((a,b)=>a.ts-b.ts);
  }

  // ---------- metrics ----------
  async function saveMetric(rec){
    const i = State.metrics.findIndex(m=>m.id===rec.id);
    if(i>=0) State.metrics[i]=rec; else State.metrics.push(rec);
    State.metrics.sort((a,b)=> a.date<b.date?-1: a.date>b.date?1:0);
    await put('metrics',rec);
  }
  async function deleteMetric(id){
    State.metrics = State.metrics.filter(m=>m.id!==id);
    await del('metrics',id);
  }

  // ---------- backup / restore ----------
  async function exportAll(){
    return {
      app:'defi-anabolik', version:1, exportedAt:new Date().toISOString(),
      settings: State.settings,
      active: State.active,
      logs: State.logs,
      metrics: State.metrics,
    };
  }
  async function importAll(obj){
    if(!obj || obj.app!=='defi-anabolik') throw new Error('Geçersiz yedek dosyası.');
    await clear('logs'); await clear('metrics');
    State.logs = (obj.logs||[]).slice();
    State.metrics = (obj.metrics||[]).slice();
    for(const l of State.logs) await put('logs',l);
    for(const m of State.metrics) await put('metrics',m);
    State.active = obj.active || null;
    await (State.active ? put('kv',{k:'active',v:State.active}) : del('kv','active'));
    if(obj.settings){ State.settings = Object.assign({}, DEFAULT_SETTINGS, obj.settings); await saveSettings(); }
    State.logs.sort((a,b)=>a.ts-b.ts);
    State.metrics.sort((a,b)=> a.date<b.date?-1: a.date>b.date?1:0);
  }
  async function wipeAll(){
    await clear('logs'); await clear('metrics'); await clear('kv');
    State.logs=[]; State.metrics=[]; State.active=null;
    State.settings = Object.assign({}, DEFAULT_SETTINGS);
  }

  return { init, saveSettings, saveActive, clearActive,
           commitLog, removeLog, lastForExercise, historyForExercise,
           saveMetric, deleteMetric, exportAll, importAll, wipeAll };
})();

// ============================================================
//  Active-workout domain logic
// ============================================================

// build a fresh active workout for a phase/day
function newActive(phase, dayIdx){
  const day = PROGRAM[phase].days[dayIdx];
  const ex = {};
  day.ex.forEach(([rawName,reps]) => {
    const n = setCount(reps);
    ex[rawName] = { sets: Array.from({length:n}, ()=>({w:null,r:null,done:false})), note:'' };
  });
  return { phase, dayIdx, date: todayStr(), startedTs: Date.now(), ex, note:'' };
}

// ensure active matches a phase/day (start or resume)
function startWorkout(phase, dayIdx){
  if(State.active && State.active.phase===phase && State.active.dayIdx===dayIdx){
    return State.active;
  }
  State.active = newActive(phase, dayIdx);
  Store.saveActive();
  return State.active;
}

function activeEx(rawName){
  if(!State.active) return null;
  return State.active.ex[rawName];
}

// is an exercise fully completed (all sets ticked)?
function isExDone(rawName){
  const e = activeEx(rawName);
  return !!(e && e.sets.length && e.sets.every(s=>s.done));
}
function exProgress(rawName){
  const e = activeEx(rawName);
  if(!e) return {done:0,total:0};
  return { done: e.sets.filter(s=>s.done).length, total: e.sets.length };
}

// log id for a completed exercise within the active session
function logId(active, rawName){
  return `${active.date}|${active.phase}|${active.dayIdx}|${rawName}`;
}

// commit / remove a completed exercise to history when its done-state changes
async function syncExerciseLog(rawName){
  const a = State.active; if(!a) return;
  const e = a.ex[rawName];
  const id = logId(a, rawName);
  const day = PROGRAM[a.phase].days[a.dayIdx];
  const reps = (day.ex.find(r=>r[0]===rawName)||[])[1] || '';
  if(isExDone(rawName)){
    const sets = e.sets.map(s=>({w:s.w, r:s.r}));
    const volume = sets.reduce((t,s)=> t + (s.w||0)*(s.r||0), 0);
    await Store.commitLog({
      id, ts: Date.now(), date: a.date, phase: a.phase, dayIdx: a.dayIdx,
      exName: cleanName(rawName), rawName, reps, sets, volume, note: e.note||''
    });
  } else {
    if(State.logs.some(l=>l.id===id)) await Store.removeLog(id);
  }
}

// ---- aggregate helpers ----
function epley1RM(w, r){ return (w>0&&r>0) ? Math.round(w*(1+r/30)) : 0; }
function bestSet(sets){           // returns {w,r,e1rm} of the heaviest est-1RM set
  let best=null;
  (sets||[]).forEach(s=>{ const e=epley1RM(s.w,s.r); if(e && (!best||e>best.e1rm)) best={w:s.w,r:s.r,e1rm:e}; });
  if(!best){ const w=(sets||[]).find(s=>s.w); if(w) best={w:w.w,r:w.r,e1rm:0}; }
  return best;
}
function logVolume(l){ return (l.sets||[]).reduce((t,s)=>t+(s.w||0)*(s.r||0),0); }
// heaviest set actually lifted (tie-broken by reps)
function topSet(sets){
  let best=null;
  (sets||[]).forEach(s=>{ if(s.w!=null){ if(!best || s.w>best.w || (s.w===best.w && (s.r||0)>(best.r||0))) best={w:s.w,r:s.r}; } });
  return best;
}

// distinct workout dates (a session = one or more logged exercises on a date)
function sessionDates(){
  const map = new Map();
  for(const l of State.logs){
    if(!map.has(l.date)) map.set(l.date, []);
    map.get(l.date).push(l);
  }
  return [...map.entries()].sort((a,b)=> a[0]<b[0]?1:-1); // newest first
}

// consecutive-day streak ending today/yesterday
function currentStreak(){
  const dates = [...new Set(State.logs.map(l=>l.date))].sort(); // asc
  if(!dates.length) return 0;
  const set = new Set(dates);
  let streak=0; const d=new Date();
  // allow streak to count if today not yet trained but yesterday was
  if(!set.has(todayStr(d))) d.setDate(d.getDate()-1);
  while(set.has(todayStr(d))){ streak++; d.setDate(d.getDate()-1); }
  return streak;
}

// total volume across all logs
function totalVolume(){ return State.logs.reduce((t,l)=>t+logVolume(l),0); }
