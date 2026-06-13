/* ============================================================
   DeFi Anabolik — lightweight SVG charts (offline, no deps)
   ============================================================ */

// Build a responsive line chart as an inline SVG string.
// data: [{label, value}]  (oldest → newest)
function lineChart(data, opts={}){
  data = (data||[]).filter(d=>d.value!=null && !isNaN(d.value));
  if(data.length===0){
    return `<div class="chart-empty">Henüz veri yok</div>`;
  }
  const W=320, H=150, padL=34, padR=12, padT=14, padB=24;
  const iw=W-padL-padR, ih=H-padT-padB;
  const vals=data.map(d=>+d.value);
  let mn=Math.min(...vals), mx=Math.max(...vals);
  if(mn===mx){ mn-=1; mx+=1; }
  const pad=(mx-mn)*0.12; mn-=pad; mx+=pad;
  const n=data.length;
  const X=i=> n===1 ? padL+iw/2 : padL + (i/(n-1))*iw;
  const Y=v=> padT + ih - ((v-mn)/(mx-mn))*ih;
  const accent = opts.color || 'var(--accent)';

  const pts = data.map((d,i)=>[X(i),Y(d.value)]);
  const linePath = pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const areaPath = linePath+` L${pts[pts.length-1][0].toFixed(1)} ${(padT+ih).toFixed(1)} L${pts[0][0].toFixed(1)} ${(padT+ih).toFixed(1)} Z`;

  // y gridlines (3)
  let grid='';
  for(let g=0; g<=2; g++){
    const v = mn + (g/2)*(mx-mn);
    const y = Y(v);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W-padR}" y2="${y.toFixed(1)}" class="chart-grid"/>`;
    grid += `<text x="${padL-6}" y="${(y+3).toFixed(1)}" class="chart-ylab">${(+v.toFixed( (mx-mn)<8?1:0 ))}</text>`;
  }
  // x labels (first, mid, last)
  let xlab='';
  const idxs = n===1 ? [0] : [0, Math.floor((n-1)/2), n-1];
  [...new Set(idxs)].forEach(i=>{
    xlab += `<text x="${X(i).toFixed(1)}" y="${H-6}" class="chart-xlab" text-anchor="${i===0?'start':i===n-1?'end':'middle'}">${data[i].label}</text>`;
  });
  const dots = pts.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i===n-1?3.6:2.4}" class="chart-dot${i===n-1?' last':''}"/>`).join('');

  const uid = 'g'+Math.random().toString(36).slice(2,7);
  return `<svg viewBox="0 0 ${W} ${H}" class="linechart" preserveAspectRatio="none" style="--c:${accent}">
    <defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.28"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient></defs>
    ${grid}
    <path d="${areaPath}" fill="url(#${uid})"/>
    <path d="${linePath}" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
    ${xlab}
  </svg>`;
}

// small inline sparkline (no axes) for cards
function sparkline(values, color){
  values=(values||[]).filter(v=>v!=null&&!isNaN(v));
  if(values.length<2) return '';
  const W=120,H=34,p=3;
  let mn=Math.min(...values),mx=Math.max(...values); if(mn===mx){mn-=1;mx+=1;}
  const X=i=>p+(i/(values.length-1))*(W-2*p);
  const Y=v=>p+(H-2*p)-((v-mn)/(mx-mn))*(H-2*p);
  const d=values.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" class="spark"><path d="${d}" fill="none" stroke="${color||'var(--accent)'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
