// =====================================================================
// FIFTY — Omar's digital alter ego, shown with real character artwork.
//
//   fifty/manifest.json   the artwork library: every image is tagged by
//                         body-composition stage, outfit, expression, posture.
//                         Add art by dropping a file in fifty/ and adding one
//                         entry there; no code changes.
//   FiftyArt.pick(...)    picks the closest existing image for what today's
//                         data calls for, and records any combination that
//                         has no artwork yet (it never distorts an image to
//                         fake one).
//   FiftyState.derive(...) works out stage, outfit and expression from the
//                         dashboard's own data. Nothing is hardcoded.
// =====================================================================
(function(){
  let M=null;
  const missing=new Map();
  function load(man){ M=man&&Array.isArray(man.assets)?man:null; missing.clear(); }
  const stages=()=> (M&&M.stages)||[];
  // closest stage: body fat first (it decides how he looks), weight second
  // (about 4 lb ≈ 1% body fat), so a heavy-water day can't move him a stage.
  function stageFor(bf, weight){
    const S=stages(); if(!S.length) return null;
    if(bf==null && weight==null) return null;
    let best=null, bestD=Infinity;
    for(const s of S){
      const d=(bf!=null? Math.abs(bf-s.bodyFat) : 0) + (weight!=null? Math.abs(weight-s.weight)*(bf!=null?0.25:1) : 0);
      if(d<bestD){ bestD=d; best=s; }
    }
    return best;
  }
  const note=(k,why)=>{ if(!missing.has(k)) missing.set(k,why); };
  // Find art for {kind, stage, outfit, expression}. Exact match first, then the
  // nearest stage that has it (and say so). Returns {asset, exact}.
  function pick(kind, want){
    if(!M) return null;
    const pool=M.assets.filter(a=>a.kind===kind);
    const match=a=> (want.outfit==null||a.outfit===want.outfit) && (want.expression==null||a.expression===want.expression);
    let c=pool.filter(match);
    if(!c.length) return null;
    const exact=c.find(a=>a.stage===want.stage);
    if(exact) return {asset:exact, exact:true};
    c.sort((x,y)=>Math.abs(x.stage-want.stage)-Math.abs(y.stage-want.stage));
    const label=[kind, want.outfit, want.expression].filter(Boolean).join(' · ');
    note(`${label} at stage ${want.stage}`, `using stage ${c[0].stage} art until this exists`);
    return {asset:c[0], exact:false};
  }
  const url=a=> a ? 'fifty/'+a.file : '';
  // Every combination the library could hold but doesn't yet: the art to commission.
  function gaps(){
    if(!M) return [];
    const have=k=>M.assets.some(k);
    const out=[];
    for(const s of stages()){
      for(const o of M.outfits||[]) if(!have(a=>a.kind==='outfit'&&a.stage===s.stage&&a.outfit===o)) out.push({stage:s.stage, stageLabel:s.label, kind:'outfit', what:o});
      for(const e of M.expressions||[]) if(!have(a=>a.kind==='face'&&a.stage===s.stage&&a.expression===e)) out.push({stage:s.stage, stageLabel:s.label, kind:'face', what:e});
    }
    return out;
  }
  window.FiftyArt={ load, stageFor, pick, url, stages, gaps, missing:()=>[...missing.entries()].map(([k,v])=>({combo:k, note:v})), noteMissing:note };
})();

// =====================================================================
// FiftyState: everything Fifty shows comes from the dashboard's own data.
// =====================================================================
(function(){
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const metric=(d,name)=>{ for(const c of d.categories||[]){ const m=(c.metrics||[]).find(x=>x.name===name); if(m) return m; } return null; };
  const dayKey=dt=>`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;

  // Weight, smoothed: exponential moving average over the daily HealthKit
  // series (7-day half-life), so a salty dinner doesn't change his body.
  function smoothedWeight(d, hist){
    const pts=[];
    if(hist&&Array.isArray(hist.days)) for(const x of hist.days){ const v=x.metrics&&x.metrics.bodyMass; if(typeof v==='number'&&isFinite(v)) pts.push({date:x.date,v}); }
    const wm=metric(d,'Weight');
    if(!pts.length) return wm&&wm.value ? {value:wm.value, from:'latest weigh-in', n:1, latest:wm.value, latestDate:wm.date} : null;
    pts.sort((a,b)=>a.date<b.date?-1:1);
    const alpha=1-Math.pow(0.5,1/7); let ema=pts[0].v, prev=new Date(pts[0].date+'T12:00:00');
    for(const p of pts.slice(1)){ const dt=new Date(p.date+'T12:00:00'); const gap=Math.max(1,Math.round((dt-prev)/864e5)); const a=1-Math.pow(1-alpha,gap); ema+= (p.v-ema)*a; prev=dt; }
    const last=pts[pts.length-1];
    return {value:Math.round(ema*10)/10, from:`${pts.length} weigh-ins, 7-day smoothing`, n:pts.length, latest:last.v, latestDate:last.date};
  }

  // Which body-composition stage of artwork fits: body fat (DEXA) leads,
  // smoothed weight second. If the numbers go backwards, so does the stage.
  function build(d, hist){
    const w=smoothedWeight(d,hist), bf=metric(d,'DEXA Body Fat'), lm=metric(d,'Lean Mass');
    const src={weight:w, bodyFat:bf&&bf.value?{value:bf.value,date:bf.date}:null, lean:lm&&lm.value?{value:lm.value,date:lm.date}:null};
    const st=window.FiftyArt ? FiftyArt.stageFor(src.bodyFat?src.bodyFat.value:null, w?w.value:null) : null;
    return {stage: st?st.stage:1, stageInfo:st, src};
  }

  // Transformation timeline from recorded measurements only: the project
  // start, each measurement since, today, and the goal (marked projected).
  function timeline(d){
    const bf=metric(d,'DEXA Body Fat'), wm=metric(d,'Weight'), lm=metric(d,'Lean Mass');
    const start=(d.athlete&&(d.athlete.project_start||d.athlete.program_start))||null;
    const series=m=>{ if(!m) return []; const h=(m.history||[]).map(x=>({date:x.date,value:x.value})); if(m.value!=null&&m.date) h.push({date:m.date,value:m.value}); return h.filter(x=>x.date&&x.value!=null).sort((a,b)=>a.date<b.date?-1:1); };
    const B=series(bf), W=series(wm), L=series(lm);
    const at=(arr,date)=>{ let v=null; for(const x of arr){ if(x.date<=date) v=x; } return v; };
    const dates=[...new Set(B.map(x=>x.date))].filter(x=>!start||x>=start);
    const rows=dates.map(dt=>{ const b=at(B,dt), w=at(W,dt), l=at(L,dt); const st=FiftyArt.stageFor(b?b.value:null, w?w.value:null);
      return {date:dt, bodyFat:b&&b.value, weight:w&&w.value, lean:l&&l.value, stage:st?st.stage:null, kind:'actual'}; });
    if(rows.length){ rows[0].label='Project start'; rows[rows.length-1].label = rows.length>1 ? 'Latest measurement' : 'Project start'; }
    const goal=FiftyArt.stages().slice(-1)[0];
    if(goal) rows.push({label:'Goal', kind:'projected', stage:goal.stage, bodyFat:goal.bodyFat, weight:goal.weight});
    return rows;
  }

  // Today's planned day from the training log (same week-matching as the dashboard).
  function today(d, log, now){
    if(!log||!Array.isArray(log.weeks)) return null;
    const order=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const ps=d.athlete&&(d.athlete.program_start||d.athlete.project_start);
    const t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    const startOf=w=>{ const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(w.week_start||''); if(m) return new Date(+m[1],+m[2]-1,+m[3]);
      if(ps&&w.week){ const p=new Date(ps+'T00:00:00'); return new Date(p.getFullYear(),p.getMonth(),p.getDate()+(w.week-1)*7); } return null; };
    const dayOf=(dt)=>{ for(const w of log.weeks){ const s=startOf(w); if(!s) continue; const i=Math.round((dt-s)/864e5); if(i>=0&&i<7){ const days=w.days||w.deload_days; if(days&&days[order[i]]) return {week:w, day:days[order[i]], key:order[i]}; } } return null; };
    const yest=new Date(t0); yest.setDate(t0.getDate()-1);
    let load=0; for(let i=0;i<7;i++){ const dt=new Date(t0); dt.setDate(t0.getDate()-i); const x=dayOf(dt); if(x&&x.day.done) load+=(+x.day.mileage||0); }
    return {today:dayOf(t0), yesterday:dayOf(yest), load7:load};
  }

  // What he wears: today's scheduled activity, with a journal entry of today
  // overriding it (if you said you rolled, he's in his gi).
  function outfitFor(d, t, journal, now){
    const day=t&&t.today&&t.today.day;
    const text=day?((day.plan||[]).join(' ')+' '+(day.pillar||'')):'';
    const mi=day?(+day.mileage||0):0;
    const todayStr=dayKey(now);
    const rung=(d.race_ladder&&d.race_ladder.rungs||[]).find(r=>r.date===todayStr);
    if(rung || /\brace\b|race day|Peacock|Canyonlands/i.test(text)) return {outfit:'race', why:'race day'};
    const jt=((journal&&journal.entries)||[]).filter(e=>e.date===todayStr).map(e=>e.type);
    if(jt.includes('BJJ')) return {outfit:'bjj', why:'you logged BJJ today'};
    if(jt.includes('Strength')) return {outfit:'strength', why:'you logged strength today'};
    if(jt.includes('Recovery')) return {outfit:'recovery', why:'you logged recovery today'};
    if(!day) return {outfit:'rest', why:'nothing scheduled'};
    if(/full rest|rest day|no training/i.test(text)) return {outfit:'rest', why:'rest day'};
    if(day.pillar==='Recovery' || /^\s*Recovery/i.test(text)) return {outfit:'recovery', why:'recovery day'};
    if(mi>0 && (/trail|Skyline/i.test(text) || mi>=8)) return {outfit:'trail', why:`${mi} mi ${/trail/i.test(text)?'on trail':'long run'}`};
    if(day.pillar==='Strength' && mi<=5 && /Strength [AB]/i.test(text)) return {outfit:'strength', why:'strength day'};
    if(mi>0) return {outfit:'run', why:`${mi} mi run`};
    if(/Strength [AB]/i.test(text)) return {outfit:'strength', why:'strength day'};
    if(/BJJ|Rolling|Teach/i.test(text)) return {outfit:'bjj', why:'BJJ day'};
    return {outfit:'recovery', why:'mobility day'};
  }

  // Recovery read from HealthKit: last night's sleep, HRV vs your 30-day
  // average, resting HR vs your 30-day average.
  function recovery(d, live, hist){
    const avg=k=>{ if(!hist||!Array.isArray(hist.days)) return null; const v=hist.days.map(x=>x.metrics&&x.metrics[k]).filter(x=>typeof x==='number'&&isFinite(x)); return v.length>=4?v.reduce((a,b)=>a+b,0)/v.length:null; };
    const cur=k=>(live&&live.metrics&&typeof live.metrics[k]==='number')?live.metrics[k]:null;
    const sleep=cur('sleepDurationHours'), hrv=cur('hrvSDNN'), rhr=cur('restingHeartRate');
    const hrvA=avg('hrvSDNN'), rhrA=avg('restingHeartRate');
    let score=0, n=0, notes=[];
    if(sleep!==null){ n++; if(sleep<6){score-=2;notes.push(`${sleep.toFixed(1)} h sleep`);} else if(sleep>=7.25){score+=1;notes.push(`${sleep.toFixed(1)} h sleep`);} }
    if(hrv!==null&&hrvA){ n++; const r=hrv/hrvA; if(r<0.85){score-=1.5;notes.push(`HRV ${Math.round(hrv)} (below your ${Math.round(hrvA)} avg)`);} else if(r>=1.05){score+=1;notes.push(`HRV ${Math.round(hrv)} (above your ${Math.round(hrvA)} avg)`);} }
    if(rhr!==null&&rhrA){ n++; if(rhr>=rhrA+5){score-=1;notes.push(`resting HR ${Math.round(rhr)} (up from ${Math.round(rhrA)})`);} else if(rhr<=rhrA-2){score+=.5;} }
    const level = n===0 ? 'unknown' : score<=-1.5 ? 'poor' : score>=1.5 ? 'good' : 'normal';
    return {level, notes, sleep, hrv, rhr, hrvA, rhrA};
  }

  function milestone(d, now){
    const t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    for(const w of d.wins||[]){
      if(!w.achieved||!w.date) continue;
      const m=String(w.date).match(/([A-Z][a-z]{2})\w*\s+(\d{1,2})\s+(\d{4})/); if(!m) continue;
      const dt=new Date(`${m[1]} ${m[2]} ${m[3]}`); if(isNaN(dt)) continue;
      const age=(t0-dt)/864e5; if(age>=0&&age<=1) return w.label;
    }
    return null;
  }

  function derive(d, log, live, hist, journal, now){
    now=now||new Date();
    const b=build(d,hist), t=today(d,log,now), o=outfitFor(d,t,journal,now), r=recovery(d,live,hist), ms=milestone(d,now);
    const td=t&&t.today, yd=t&&t.yesterday;
    const doneToday = td&&td.day.done;
    const fresh = (typeof JOURNEY_FRESH_START==='string') ? new Date(JOURNEY_FRESH_START+'T00:00:00') : null;
    const ydDate=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1);
    const missedYesterday = yd && !yd.day.done && yd.day.pillar!=='Recovery' && (!fresh||ydDate>=fresh);
    const hard = td && /Quality|Hills|Tempo|Z4|Threshold|Long \d+/i.test((td.day.plan||[]).join(' '));
    const highLoad = (t&&t.load7>=25) || hard;
    let expression='focused', why='normal recovery';
    if(ms){ expression='milestone'; why=`milestone: ${ms}`; }
    else if(doneToday && (+td.day.mileage||0)>=10){ expression='milestone'; why=`${td.day.mileage} mi done today`; }
    else if(doneToday){ expression='satisfied'; why='today’s session is done'; }
    else if(r.level==='poor'){ expression='tired'; why=r.notes.join(', '); }
    else if(missedYesterday){ expression='encouraging'; why='yesterday’s session didn’t get logged'; }
    else if(highLoad){ expression='determined'; why= hard ? 'big session on the plan' : `${Math.round(t.load7)} mi in the last 7 days`; }
    else if(o.outfit==='recovery'||o.outfit==='rest'){ expression='calm'; why=o.why; }
    else if(r.level==='good'){ expression='recovered'; why=r.notes.join(', ')||'well recovered'; }
    return {params:{stage:b.stage, outfit:o.outfit, expression}, why:{expression:why, outfit:o.why}, stageInfo:b.stageInfo, src:b.src, recovery:r, today:td, load7:t&&t.load7};
  }

  // Turn a state into the three images on screen, closest art when exact art is missing.
  const OUTFIT_FALLBACK={rest:'recovery'};
  const FACE_FALLBACK={calm:'focused'};
  function art(st){
    const p=st.params, A=window.FiftyArt; if(!A) return null;
    const body=A.pick('body',{stage:p.stage, outfit:'standard'});
    let outfit=A.pick('outfit',{stage:p.stage, outfit:p.outfit});
    if(!outfit && OUTFIT_FALLBACK[p.outfit]){ A.noteMissing(`outfit · ${p.outfit}`, `showing ${OUTFIT_FALLBACK[p.outfit]} until this exists`); outfit=A.pick('outfit',{stage:p.stage, outfit:OUTFIT_FALLBACK[p.outfit]}); }
    let face=A.pick('face',{stage:p.stage, expression:p.expression});
    if(!face && FACE_FALLBACK[p.expression]){ A.noteMissing(`face · ${p.expression}`, `showing ${FACE_FALLBACK[p.expression]} until this exists`); face=A.pick('face',{stage:p.stage, expression:FACE_FALLBACK[p.expression]}); }
    return {body, outfit, face};
  }
  window.FiftyState = { derive, smoothedWeight, timeline, art };
})();
