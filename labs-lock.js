// Labs lock: blood work lives encrypted in labs.enc.json. data.json only keeps
// the in-range / out-of-range counts, so the Blood Work score and the overall
// gauge still work for everyone, but the markers themselves open only with the
// lab key. Everything is decrypted on your own device; the key never leaves it.
(function(){
  const KEY_STORE='p50_lab_key';
  const enc=new TextEncoder(), dec=new TextDecoder();
  const b64=buf=>{ const b=new Uint8Array(buf); let s=''; for(let i=0;i<b.length;i+=0x8000) s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000)); return btoa(s); };
  const unb64=s=>Uint8Array.from(atob(String(s).replace(/\s/g,'')),c=>c.charCodeAt(0));
  const norm=k=>String(k||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');   // dashes/spaces/case don't matter

  async function deriveKey(labKey, saltB64, iter){
    const base=await crypto.subtle.importKey('raw',enc.encode(norm(labKey)),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt:unb64(saltB64),iterations:iter||310000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  // payload: {metrics:[...], thyroid_history:"..."}
  async function lock(labKey, payload, prev){
    const salt=(prev&&prev.salt)||b64(crypto.getRandomValues(new Uint8Array(16)));
    const iter=(prev&&prev.iter)||310000;
    const key=await deriveKey(labKey,salt,iter);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(payload)));
    return {v:1,cipher:'AES-GCM-256',kdf:'PBKDF2-SHA256',iter,salt,iv:b64(iv),ct:b64(ct)};
  }
  async function unlock(labKey, file){
    const key=await deriveKey(labKey,file.salt,file.iter);
    const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(file.iv)},key,unb64(file.ct));
    return JSON.parse(dec.decode(pt));
  }
  // same rules the dashboard scores labs by: out-of-range = red, otherwise green
  function summary(metrics){
    let green=0,amber=0,red=0,untested=0;
    for(const m of metrics||[]){
      if(m.watch) continue;
      if(m.value===null||m.value===undefined){ untested++; continue; }
      if(m.flag==='out') red++; else green++;
    }
    // flagged = every marker marked out of range, which is what the Labs header counts
    const flagged=(metrics||[]).filter(m=>m.flag==='out').length;
    return {green,amber,red,untested,tested:green+amber+red,flagged};
  }
  const store={
    get(){ try{ return localStorage.getItem(KEY_STORE)||sessionStorage.getItem(KEY_STORE); }catch(e){ return null; } },
    set(k,remember){ try{ (remember?localStorage:sessionStorage).setItem(KEY_STORE,k); }catch(e){} },
    clear(){ try{ localStorage.removeItem(KEY_STORE); sessionStorage.removeItem(KEY_STORE); }catch(e){} }
  };
  // Fill a loaded data.json in place, if this device has the key. Returns true if unlocked.
  async function fill(d){
    const c=(d.categories||[]).find(x=>x.id==='labs');
    if(!c||!c.locked) return false;
    const k=store.get(); if(!k) return false;
    try{
      const file=await fetch((c.locked.file||'labs.enc.json')+'?v='+Date.now()).then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); });
      const p=await unlock(k,file);
      c.metrics=p.metrics||[]; c.unlocked=true;
      if(p.thyroid_history){ d.protocol=d.protocol||{}; d.protocol.thyroid_history=p.thyroid_history; }
      // put back the lab numbers quoted elsewhere (nutrition targets, notes)
      for(const e of p.extra||[]){ let o=d; for(let i=0;i<e.path.length-1;i++){ o=o&&o[e.path[i]]; } if(o) o[e.path[e.path.length-1]]=e.value; }
      return true;
    }catch(e){ c.unlockError=true; return false; }
  }
  // check a key against the published file before saving it
  async function tryKey(k, file){ const f=file||await fetch('labs.enc.json?v='+Date.now()).then(r=>r.json()); await unlock(k,f); return true; }
  // Journal: entries live encrypted under journal.locked; journal.index keeps only
  // id/date/type public so the dashboard can count and date them.
  async function openJournal(j){
    if(!j||!j.locked) return j;                                   // old, unlocked format
    const k=store.get();
    if(k){ try{ const p=await unlock(k,j.locked); return {...j, entries:p.entries||[], unlocked:true}; }catch(e){} }
    return {...j, entries:(j.index||[]).map(e=>({...e})), unlocked:false};
  }
  async function sealJournal(labKey, entries, prevLocked){
    const locked=await lock(labKey,{entries},prevLocked);
    return {v:2, index:entries.map(e=>({id:e.id,date:e.date,type:e.type})), locked};
  }
  window.LabsLock={lock,unlock,summary,fill,store,norm,tryKey,openJournal,sealJournal};
})();
