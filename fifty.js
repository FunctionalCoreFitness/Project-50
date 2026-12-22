// =====================================================================
// FIFTY — Omar's digital alter ego. A layered, parametric character.
//
//   FiftyRig.svg(p)        draws him. p = {
//       build:   { mass, fat, muscle }   each 0..1 (see FiftyState.build)
//       outfit:  'run' | 'trail' | 'strength' | 'bjj' | 'recovery' | 'race'
//       expression: 'confident' | 'relaxed' | 'tired' | 'determined'
//                 | 'satisfied' | 'encouraging' | 'celebrate'
//       view:    'full' (default) | 'bust'
//   }
//   FiftyState.derive(d, log, live, hist, journal)  works out p from the
//       dashboard's own data and says why, so nothing is hardcoded.
//
// Layers, back to front: shadow, back arm, legs, footwear, bottoms, torso
// (skin), garment, vest/bib/belt, front arm (+sleeve), neck, head (skull,
// ears, beard, brows, eyes, mouth). The face is one fixed set of features;
// only the expression parts move, so he always reads as the same man.
// Height and skeleton never change: only volumes do.
// =====================================================================
(function(){
  const NAVY='#1a2a45', NAVY_D='#101c31', NAVY_L='#2b4068', GOLD='#c9a24a', GOLD_L='#e4c27a';
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const f=n=>Math.round(n*10)/10;

  // deterministic pseudo-random, so the beard's gray strands never flicker
  function rng(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }

  function svg(p){
    const b=p.build||{mass:.5,fat:.5,muscle:.5};
    const mass=clamp(b.mass,0,1), fat=clamp(b.fat,0,1), mus=clamp(b.muscle,0,1);
    const outfit=p.outfit||'run', ex=p.expression||'relaxed', view=p.view||'full';
    const u='f'+Math.random().toString(36).slice(2,7);
    const cx=100;

    // ---- body volumes (skeleton fixed) ----
    const sh = 35 + mus*7 + mass*2;            // shoulder half-width (deltoid outer edge)
    const ch = sh - 5;                         // chest half-width at the armpit
    const wa = 23 + fat*13 + mass*4;           // waist half-width
    const hp = 25 + fat*5 + mass*3;            // hip half-width
    const armT = 1 + mus*0.35 + fat*0.12;      // arm thickness factor
    const legT = 1 + mus*0.22 + fat*0.12 + mass*0.08;
    const def = clamp((1-fat)*0.9 + mus*0.25 - 0.25, 0.08, 0.85);   // visible muscle definition
    const belly = fat*0.7 + mass*0.3;          // 0..1 how much belly shows

    // ---- posture ----
    const tired = ex==='tired';
    const slump = tired ? 2.4 : 0;             // shoulders and head settle a little
    const headTilt = tired ? 4 : (ex==='celebrate' ? -4 : 0);

    // ---- palette ----
    const skin=`url(#${u}sk)`, skinS='#8b5b3c', skinH='#d9a57a';

    // ---- garment specs per outfit ----
    const top = { run:'singlet', race:'singlet', trail:'singlet', strength:'tank', bjj:'gi', recovery:'hoodie' }[outfit];
    const bottoms = { run:'short', race:'short', trail:'short', strength:'training', bjj:'gipants', recovery:'joggers' }[outfit];
    const feet = { run:'runner', race:'racer', trail:'trail', strength:'trainer', bjj:'bare', recovery:'sneaker' }[outfit];
    const longSleeve = top==='gi' || top==='hoodie';
    const topCol = top==='gi' ? '#16171a' : NAVY;
    const topColL = top==='gi' ? '#2c2d31' : NAVY_L;

    // =========================== ARMS ===========================
    // a1 = shoulder angle, a2 = elbow angle (degrees, + = toward body side), hand = open|fist|thumb
    const pose = {
      confident:  [[ -6, 8,'open'],[ -6, 8,'open']],
      relaxed:    [[ -4, 6,'open'],[ -4, 6,'open']],
      tired:      [[ -2, 3,'open'],[ -2, 3,'open']],
      determined: [[ -8,22,'fist'],[ -8,22,'fist']],
      satisfied:  [[ -46, 84,'fist'],[ -46, 84,'fist']],   // hands on hips
      encouraging:[[ -14, 150,'thumb'],[ -6, 8,'open']],      // thumbs-up across the chest (front arm)
      celebrate:  [[ -158,-12,'fist'],[ -158,-12,'fist']],
    }[ex] || [[-4,6,'open'],[-4,6,'open']];
    function arm(side, front){
      // side -1 = his right (viewer's left), +1 = his left (viewer's right)
      const [a1,a2,hand] = pose[side<0?0:1];
      const s=side, x=cx+s*(sh-6), y=92+slump;
      const ua=8.6*armT, fa=6.6*armT;                // upper/forearm half widths
      const defL = def>0.2 ? `<path d="M${-ua*0.25*s} 10 C${-ua*0.05*s} 20 ${-ua*0.1*s} 28 ${-ua*0.3*s} 34" stroke="${skinS}" stroke-width=".9" fill="none" opacity="${f(def*0.6)}"/>` : '';
      const delt = `<path d="M${-(ua+2)*s} -4 C${-(ua+3.5)*s} 6 ${-(ua+2.5)*s} 13 ${-ua*0.7*s} 19 Q0 21 ${ua*0.8*s} 15 C${(ua+1.5)*s} 6 ${(ua+1)*s} -1 ${ua*0.9*s} -6 Q0 -11 ${-(ua+2)*s} -4Z" fill="${skin}"/>
        <path d="M${-ua*0.7*s} 18.5 Q${-ua*0.1*s} 22 ${ua*0.6*s} 17" stroke="${skinS}" stroke-width=".9" fill="none" opacity="${f(0.15+def*0.5)}"/>`;
      let handSvg;
      if(hand==='fist') handSvg=`<path d="M${-fa*0.85} 34 C${-fa*1.05} 38 ${-fa*1.05} 44 ${-fa*0.6} 47 Q0 49.5 ${fa*0.6} 47 C${fa*1.05} 44 ${fa*1.05} 38 ${fa*0.85} 34Z" fill="${skin}"/><path d="M${-fa*0.6} 41 h${fa*1.2} M${-fa*0.55} 44 h${fa*1.1}" stroke="${skinS}" stroke-width=".7" opacity=".55"/>`;
      else if(hand==='thumb') handSvg=`<path d="M${-fa*0.85} 34 C${-fa*1.05} 38 ${-fa*1.05} 44 ${-fa*0.6} 47 Q0 49.5 ${fa*0.6} 47 C${fa*1.05} 44 ${fa*1.05} 38 ${fa*0.85} 34Z" fill="${skin}"/><path d="M${-fa*0.2*s} 35 C${-fa*0.3*s} 30 ${-fa*0.4*s} 26 ${-fa*0.1*s} 24 C${fa*0.35*s} 23.5 ${fa*0.4*s} 28 ${fa*0.3*s} 35Z" fill="${skin}"/>`;
      else handSvg=`<path d="M${-fa*0.8} 34 C${-fa*1.1} 40 ${-fa*1} 48 ${-fa*0.45} 52 Q0 54.5 ${fa*0.5} 52 C${fa*1} 47 ${fa*1.05} 40 ${fa*0.8} 34Z" fill="${skin}"/><path d="M${fa*0.85*s} 36 q${2.4*s} 4 ${1*s} 9" stroke="${skinS}" stroke-width=".9" fill="none" opacity=".5"/>`;
      // sleeves for long-sleeve tops
      const upSleeve = longSleeve ? `<path d="M${-(ua+3.5)*s} -6 C${-(ua+4.5)*s} 12 ${-(ua+3)*s} 26 ${-(ua+2)*s} 41 L${(ua+2)*s} 41 C${(ua+3)*s} 26 ${(ua+3.5)*s} 10 ${(ua+2.5)*s} -7 Q0 -13 ${-(ua+3.5)*s} -6Z" fill="url(#${u}tp)"/>
          <path d="M${-ua*0.3*s} 6 C${-ua*0.1*s} 18 ${-ua*0.25*s} 28 ${-ua*0.5*s} 36" stroke="#000" stroke-width=".9" fill="none" opacity=".25"/>` : '';
      const loSleeve = longSleeve ? `<path d="M${-(fa+2.6)} 0 C${-(fa+3)} 10 ${-(fa+2.4)} 22 ${-(fa+1.6)} ${top==='gi'?24:31} L${fa+1.6} ${top==='gi'?24:31} C${fa+2.4} 20 ${fa+3} 10 ${fa+2.6} 0Z" fill="url(#${u}tp)"/>
          ${top==='hoodie'?`<path d="M${-(fa+1.6)} 29 h${2*fa+3.2} v3 h-${2*fa+3.2}z" fill="${NAVY_D}"/>`:''}` : '';
      const watch = (side>0 && top!=='gi') ? `<path d="M${-fa-0.6} 27 h${2*fa+1.2} v5.5 h-${2*fa+1.2}z" fill="#14171b"/><rect x="${-3.2}" y="27.4" width="6.4" height="4.8" rx="1.2" fill="#2a2f36"/>` : '';
      return `<g transform="translate(${x},${y}) rotate(${s*a1})">
        <path d="M${-ua*s} 0 C${-(ua+1.6)*s} 12 ${-(ua+0.4)*s} 26 ${-(ua-2.4)*s} 41 L${(ua-2.6)*s} 41 C${(ua-0.6)*s} 26 ${(ua+0.6)*s} 12 ${ua*s} 0 Z" fill="${skin}"/>
        ${defL}${longSleeve?'':delt}${upSleeve}
        <g transform="translate(0,40) rotate(${s*a2})">
          <path d="M${-(fa+0.8)*s} 0 C${-(fa+2)*s} 9 ${-(fa+0.6)*s} 23 ${-(fa-1.6)*s} 34 L${(fa-1.8)*s} 34 C${(fa-0.4)*s} 22 ${(fa+1)*s} 9 ${fa*s} 0 Z" fill="${skin}"/>
          ${def>0.25?`<path d="M${-fa*0.3*s} 4 C${-fa*0.6*s} 12 ${-fa*0.5*s} 20 ${-fa*0.2*s} 27" stroke="${skinS}" stroke-width=".7" fill="none" opacity="${f(def*0.45)}"/>`:''}
          ${loSleeve}${watch}${handSvg}
        </g></g>`;
    }

    // =========================== LEGS ===========================
    function leg(side){
      const s=side, x=cx+s*(11.5+fat*1.5), th=12.2*legT, kn=7*legT, ca=7.6*legT, an=4.6;
      const quad = def>0.2 ? `<path d="M${-th*0.15*s} 30 C${-th*0.35*s} 42 ${-th*0.25*s} 50 ${th*0.1*s} 56" stroke="${skinS}" stroke-width=".9" fill="none" opacity="${f(def*0.55)}"/>` : '';
      return `<g transform="translate(${x},160) rotate(${-s*1.4})">
        <path d="M${-th*s} 0 C${-(th+1.4)*s} 20 ${-(th-0.6)*s} 40 ${-kn*s} 60 C${-(ca+1.6)*s} 72 ${-(ca+1.6)*s} 84 ${-(an+1.4)*s} 100 C${-an*s} 106 ${-(an-0.2)*s} 110 ${-(an-0.4)*s} 113 L${(an-0.6)*s} 113 C${(an-0.4)*s} 106 ${(an+0.8)*s} 94 ${(ca-0.6)*s} 80 C${(ca+0.2)*s} 72 ${(kn-0.4)*s} 66 ${(kn-0.6)*s} 60 C${(th-1.8)*s} 42 ${(th-0.6)*s} 20 ${(th-1.4)*s} 0 Z" fill="${skin}"/>
        ${quad}
        <path d="M${-kn*0.55*s} 58 Q0 62 ${kn*0.5*s} 58" stroke="${skinS}" stroke-width=".9" fill="none" opacity=".4"/>
        <path d="M${-(ca)*s} 70 C${-(ca+0.8)*s} 78 ${-(ca)*s} 86 ${-(ca-1.6)*s} 92" stroke="${skinS}" stroke-width=".8" fill="none" opacity="${f(0.15+def*0.35)}"/>
        ${footwear(s)}
      </g>`;
    }
    function footwear(s){
      if(feet==='bare') return `<path d="M${-5*s} 111 C${-6*s} 116 ${-6*s} 120 ${-5*s} 122 L${12*s} 122 C${13*s} 118 ${9*s} 114 ${5*s} 111Z" fill="${skin}"/><path d="M${4*s} 121.5 h${7*s}" stroke="${skinS}" stroke-width=".7" opacity=".5"/>`;
      const body = {runner:'#1f2733', racer:'#1a2230', trail:'#3a3f36', trainer:'#23272e', sneaker:'#2a3140'}[feet];
      const acc = {runner:GOLD, racer:GOLD_L, trail:'#c98b3a', trainer:'#8d97a5', sneaker:GOLD}[feet];
      const sole = feet==='trail' ? `<path d="M${-7.5*s} 122.5 H${14.5*s}" stroke="#1c1e1a" stroke-width="3.2" stroke-dasharray="2 1.4"/>` : `<path d="M${-7.5*s} 122.5 H${14.5*s}" stroke="#ece8df" stroke-width="2.6" stroke-linecap="round"/>`;
      return `<path d="M${-7*s} 108 C${-8.4*s} 114 ${-8.4*s} 119 ${-7*s} 121.5 L${14.5*s} 121.5 C${15.5*s} 117 ${11*s} 112.5 ${6*s} 108.5 Z" fill="${body}"/>
        <path d="M${-3*s} 113 l${10*s} 4" stroke="${acc}" stroke-width="1.6" stroke-linecap="round"/>
        ${sole}`;
    }

    // ========================= BOTTOMS =========================
    function bottomsSvg(){
      const L = cx-hp-1, R = cx+hp+1;
      if(bottoms==='short'){
        return `<path d="M${L} 157 C${L-2} 168 ${L-4} 178 ${L-5} 188 Q${cx-hp/2-2} 191 ${cx-2} 188 L${cx} 176 L${cx+2} 188 Q${cx+hp/2+2} 191 ${R+5} 188 C${R+4} 178 ${R+2} 168 ${R} 157 Z" fill="url(#${u}bt)"/>
          <path d="M${L-4} 184 l8 4.5 M${R+4} 184 l-8 4.5" stroke="${GOLD}" stroke-width="1.1" opacity=".85"/>
          <path d="M${L} 159 H${R}" stroke="${NAVY_D}" stroke-width="2.4"/>`;
      }
      if(bottoms==='training'){
        return `<path d="M${L} 157 C${L-2} 172 ${L-3} 190 ${L-3} 206 Q${cx-hp/2-2} 209 ${cx-2} 206 L${cx} 180 L${cx+2} 206 Q${cx+hp/2+2} 209 ${R+3} 206 C${R+3} 190 ${R+2} 172 ${R} 157 Z" fill="url(#${u}bt)"/>
          <path d="M${L-1} 168 v34 M${R+1} 168 v34" stroke="${GOLD}" stroke-width="1.4" opacity=".8"/>
          <path d="M${L} 159 H${R}" stroke="${NAVY_D}" stroke-width="2.6"/>`;
      }
      // full-length: gi pants or joggers
      const col = bottoms==='gipants' ? '#16171a' : '#22324f';
      const cuff = bottoms==='joggers' ? `<path d="M${cx-19} 266 h14 v5 h-14z M${cx+5} 266 h14 v5 h-14z" fill="${NAVY_D}"/>` : '';
      return `<path d="M${L} 157 C${L-3} 190 ${L-6} 230 ${cx-20} 268 L${cx-4} 268 C${cx-3} 230 ${cx-1} 200 ${cx} 184 C${cx+1} 200 ${cx+3} 230 ${cx+4} 268 L${cx+20} 268 C${R+6} 230 ${R+3} 190 ${R} 157 Z" fill="${col}"/>
        <path d="M${cx-8} 200 C${cx-10} 226 ${cx-11} 246 ${cx-12} 264 M${cx+8} 200 C${cx+10} 226 ${cx+11} 246 ${cx+12} 264" stroke="#000" stroke-width=".9" fill="none" opacity=".25"/>
        ${cuff}`;
    }

    // ========================= TORSO ==========================
    const y0 = 76 + slump;
    const torsoPath = `M${cx-11} ${y0-2} C${cx-16} ${y0+4} ${cx-sh+6} ${y0+6} ${cx-sh} ${y0+13}
             C${cx-sh-4} ${y0+17} ${cx-sh-5} ${y0+27} ${cx-ch} ${y0+34}
             C${cx-ch-1} ${y0+44} ${cx-wa-1} ${y0+52} ${cx-wa} ${y0+64}
             C${cx-wa+1} ${y0+75} ${cx-hp-1} ${y0+80} ${cx-hp-1.5} ${y0+86}
             L${cx+hp+1.5} ${y0+86}
             C${cx+hp+1} ${y0+80} ${cx+wa-1} ${y0+75} ${cx+wa} ${y0+64}
             C${cx+wa+1} ${y0+52} ${cx+ch+1} ${y0+44} ${cx+ch} ${y0+34}
             C${cx+sh+5} ${y0+27} ${cx+sh+4} ${y0+17} ${cx+sh} ${y0+13}
             C${cx+sh-6} ${y0+6} ${cx+16} ${y0+4} ${cx+11} ${y0-2} Z`;
    const torsoSkin = `<path d="${torsoPath}" fill="${skin}"/>
      <path d="M${cx-sh+4} ${y0+15} Q${cx-sh/2} ${y0+21} ${cx-6} ${y0+17} M${cx+sh-4} ${y0+15} Q${cx+sh/2} ${y0+21} ${cx+6} ${y0+17}" stroke="${skinS}" stroke-width="1" fill="none" opacity="${f(0.15+def*0.4)}"/>`;
    // the outline every garment follows, inset at the armholes for singlet/tank
    function garmentPath(inset, neckDepth){
      return `M${cx-15+inset*0.3} ${y0+1}
             C${cx-17-inset} ${y0+14} ${cx-ch+4+inset} ${y0+28} ${cx-ch+0.5} ${y0+37}
             C${cx-ch-0.5} ${y0+46} ${cx-wa-1.2} ${y0+53} ${cx-wa-0.4} ${y0+64}
             C${cx-wa+0.6} ${y0+76} ${cx-hp-1.6} ${y0+82} ${cx-hp-2.4} ${y0+90}
             Q${cx} ${y0+95+belly*3} ${cx+hp+2.4} ${y0+90}
             C${cx+hp+1.6} ${y0+82} ${cx+wa-0.6} ${y0+76} ${cx+wa+0.4} ${y0+64}
             C${cx+wa+1.2} ${y0+53} ${cx+ch+0.5} ${y0+46} ${cx+ch-0.5} ${y0+37}
             C${cx+ch-4-inset} ${y0+28} ${cx+17+inset} ${y0+14} ${cx+15-inset*0.3} ${y0+1}
             L${cx+10} ${y0+1} Q${cx} ${y0+neckDepth} ${cx-10} ${y0+1} Z`;
    }
    const bellyShade = `<ellipse cx="${cx-wa*0.12}" cy="${y0+62}" rx="${wa*0.85}" ry="${14+belly*9}" fill="url(#${u}bl)" opacity="${f(0.35+belly*0.5)}"/>`;
    const folds = `<path d="M${cx-wa+6} ${y0+70} q${wa*0.4} ${3+belly*3} ${wa*0.8} ${1+belly*2} M${cx+wa-6} ${y0+72} q-${wa*0.4} ${3+belly*2} -${wa*0.8} ${1+belly}" stroke="#000" stroke-width=".8" fill="none" opacity=".25"/>`;
    function logo(y, scale){
      return `<g transform="translate(${cx},${y}) scale(${scale})">
        <text x="0" y="0" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="700" font-style="italic" font-size="7.2" letter-spacing=".6" fill="#e9edf3">PROJECT</text>
        <text x="0" y="15" text-anchor="middle" font-family="Bebas Neue, Impact, sans-serif" font-size="19" fill="${GOLD}" stroke="${GOLD_L}" stroke-width=".3">50</text></g>`;
    }
    function garment(){
      if(top==='singlet' || top==='tank'){
        const inset = top==='singlet' ? 2.5 : 5.5;
        const bib = outfit==='race' ? `<g transform="translate(${cx},${y0+50})"><rect x="-13" y="-8" width="26" height="17" rx="1.5" fill="#f4f1ea"/><text x="0" y="4.8" text-anchor="middle" font-family="Bebas Neue, Impact, sans-serif" font-size="13" fill="${NAVY}">50</text><rect x="-13" y="-8" width="26" height="3" fill="${GOLD}"/></g>` : '';
        return `<path d="${garmentPath(inset, top==='singlet'?12:15)}" fill="url(#${u}tp)"/>
          ${bellyShade}${folds}
          <path d="M${cx-10} ${y0+1} Q${cx} ${y0+(top==='singlet'?12:15)} ${cx+10} ${y0+1}" stroke="${GOLD}" stroke-width="1" fill="none" opacity=".75"/>
          ${logo(y0+(outfit==='race'?26:30), outfit==='race'?0.75:1)}${bib}`;
      }
      if(top==='hoodie'){
        return `<path d="M${cx-22} ${y0-6} Q${cx} ${y0-14} ${cx+22} ${y0-6} L${cx+16} ${y0+6} Q${cx} ${y0+2} ${cx-16} ${y0+6}Z" fill="${NAVY_D}"/>
          <path d="M${cx-16} ${y0} C${cx-22} ${y0+6} ${cx-sh+4} ${y0+6} ${cx-sh-1} ${y0+13} C${cx-sh-6} ${y0+20} ${cx-sh-6} ${y0+30} ${cx-ch-2} ${y0+36}
             C${cx-ch-3} ${y0+48} ${cx-wa-3} ${y0+56} ${cx-wa-2} ${y0+68} C${cx-wa-1} ${y0+80} ${cx-hp-3} ${y0+86} ${cx-hp-3} ${y0+94}
             L${cx+hp+3} ${y0+94} C${cx+hp+3} ${y0+86} ${cx+wa+1} ${y0+80} ${cx+wa+2} ${y0+68} C${cx+wa+3} ${y0+56} ${cx+ch+3} ${y0+48} ${cx+ch+2} ${y0+36}
             C${cx+sh+6} ${y0+30} ${cx+sh+6} ${y0+20} ${cx+sh+1} ${y0+13} C${cx+sh-4} ${y0+6} ${cx+22} ${y0+6} ${cx+16} ${y0} Q${cx} ${y0+8} ${cx-16} ${y0}Z" fill="url(#${u}tp)"/>
          <path d="M${cx-3} ${y0+6} v14 M${cx+3} ${y0+6} v12" stroke="${GOLD}" stroke-width="1" stroke-linecap="round"/>
          <path d="M${cx-wa+5} ${y0+64} Q${cx} ${y0+60} ${cx+wa-5} ${y0+64} L${cx+wa-8} ${y0+80} Q${cx} ${y0+82} ${cx-wa+8} ${y0+80}Z" fill="#000" opacity=".14"/>
          <path d="M${cx-hp-3} ${y0+90} H${cx+hp+3} v4 H${cx-hp-3}z" fill="${NAVY_D}"/>
          ${logo(y0+36, 1.05)}`;
      }
      // BJJ gi: crossed lapels, skirt over the hips, black belt with one stripe
      return `<path d="M${cx-16} ${y0} C${cx-22} ${y0+6} ${cx-sh+4} ${y0+6} ${cx-sh-1} ${y0+13} C${cx-sh-6} ${y0+20} ${cx-sh-6} ${y0+30} ${cx-ch-2} ${y0+36}
             C${cx-ch-3} ${y0+48} ${cx-wa-3} ${y0+56} ${cx-wa-2} ${y0+68} C${cx-wa-1} ${y0+80} ${cx-hp-5} ${y0+96} ${cx-hp-6} ${y0+112}
             L${cx+hp+6} ${y0+112} C${cx+hp+5} ${y0+96} ${cx+wa+1} ${y0+80} ${cx+wa+2} ${y0+68} C${cx+wa+3} ${y0+56} ${cx+ch+3} ${y0+48} ${cx+ch+2} ${y0+36}
             C${cx+sh+6} ${y0+30} ${cx+sh+6} ${y0+20} ${cx+sh+1} ${y0+13} C${cx+sh-4} ${y0+6} ${cx+22} ${y0+6} ${cx+16} ${y0}Z" fill="url(#${u}tp)"/>
          <path d="M${cx-11} ${y0} L${cx+6} ${y0+60} L${cx+12} ${y0+58} L${cx-4} ${y0} Z" fill="#0c0d0f"/>
          <path d="M${cx+11} ${y0} L${cx-8} ${y0+66} L${cx-1} ${y0+70} L${cx+17} ${y0+4} Z" fill="#242529"/>
          <path d="M${cx-11} ${y0} Q${cx} ${y0+22} ${cx+11} ${y0}" fill="${skin}"/>
          <path d="M${cx-4} ${y0+4} q4 8 8 0" stroke="${skinS}" stroke-width=".8" fill="none" opacity=".5"/>
          <path d="M${cx-wa-2.5} ${y0+66} H${cx+wa+2.5} v7 H${cx-wa-2.5}z" fill="#0a0a0b"/>
          <path d="M${cx-6} ${y0+73} l-6 24 l5 1 l4 -22z M${cx+4} ${y0+73} l7 22 l5 -2 l-7 -20z" fill="#0a0a0b"/>
          <rect x="${cx+6.5}" y="${y0+88}" width="8.5" height="6" transform="rotate(-20 ${cx+10} ${y0+91})" fill="#b3261e"/>
          <rect x="${cx+9.6}" y="${y0+87.6}" width="1.6" height="6" transform="rotate(-20 ${cx+10} ${y0+91})" fill="#f2f2f2"/>
          <path d="M${cx+ch-6} ${y0+24} h9 v8 h-9z" fill="${NAVY}" stroke="${GOLD}" stroke-width=".5"/>
          <text x="${cx+ch-1.5}" y="${y0+30.4}" text-anchor="middle" font-family="Bebas Neue, Impact, sans-serif" font-size="6.5" fill="${GOLD}">50</text>`;
    }
    function vest(){
      if(outfit!=='trail') return '';
      const vc='#2f3237';
      return `<path d="M${cx-15} ${y0} C${cx-19} ${y0+14} ${cx-ch+2} ${y0+26} ${cx-ch} ${y0+40} L${cx-ch+1} ${y0+62} L${cx-ch+10} ${y0+62} L${cx-ch+12} ${y0+30} L${cx-12} ${y0+6} Z" fill="${vc}"/>
        <path d="M${cx+15} ${y0} C${cx+19} ${y0+14} ${cx+ch-2} ${y0+26} ${cx+ch} ${y0+40} L${cx+ch-1} ${y0+62} L${cx+ch-10} ${y0+62} L${cx+ch-12} ${y0+30} L${cx+12} ${y0+6} Z" fill="${vc}"/>
        <rect x="${cx-ch+2}" y="${y0+34}" width="7" height="16" rx="3" fill="#d8e6ef" opacity=".85"/><rect x="${cx-ch+3}" y="${y0+30.5}" width="5" height="4.5" rx="1.4" fill="${GOLD}"/>
        <rect x="${cx+ch-9}" y="${y0+34}" width="7" height="16" rx="3" fill="#d8e6ef" opacity=".85"/><rect x="${cx+ch-8}" y="${y0+30.5}" width="5" height="4.5" rx="1.4" fill="${GOLD}"/>
        <path d="M${cx-ch+9} ${y0+46} H${cx-13} M${cx+13} ${y0+46} H${cx+ch-9} M${cx-ch+9} ${y0+54} H${cx-15} M${cx+15} ${y0+54} H${cx+ch-9}" stroke="${GOLD}" stroke-width="1.2"/>`;
    }

    // ========================== HEAD ==========================
    // Fixed identity: bald, broad face, full salt-and-pepper beard, dark brows.
    const hy = slump*0.8;
    const H = y=>y+hy;
    function beard(){
      const r=rng(50), strands=[];
      for(let i=0;i<150;i++){
        const x=82+r()*36, y=H(38+r()*35), len=1.2+r()*1.8;
        strands.push(`<path d="M${f(x)} ${f(y)} l${f((x-100)*0.03+(r()-.5)*0.8)} ${f(len)}" stroke="${r()<.5?'#d6d3cd':'#9a9690'}" stroke-width=".5" opacity="${f(.45+r()*.45)}"/>`);
      }
      const mouthOpen = ex==='celebrate' || ex==='confident' || ex==='satisfied' || ex==='encouraging';
      const bd=`M82.6 ${H(38)} C82.2 ${H(50)} 84 ${H(60)} 88.5 ${H(66)} C92.5 ${H(71)} 96.5 ${H(73)} 100 ${H(73)} C103.5 ${H(73)} 107.5 ${H(71)} 111.5 ${H(66)} C116 ${H(60)} 117.8 ${H(50)} 117.4 ${H(38)}
          C116.4 ${H(44)} 114.6 ${H(48)} 111.6 ${H(50)} C108 ${H(49)} 104 ${H(48.4)} 100 ${H(48.8)} C96 ${H(48.4)} 92 ${H(49)} 88.4 ${H(50)} C85.4 ${H(48)} 83.6 ${H(44)} 82.6 ${H(38)}Z`;
      return `<clipPath id="${u}bc"><path d="${bd}"/></clipPath>
        <path d="${bd}" fill="url(#${u}bd)"/>
        <g clip-path="url(#${u}bc)">${strands.join('')}</g>
        <path d="${bd}" fill="none" stroke="#2f2c29" stroke-width=".6" opacity=".5"/>
        <path d="M91 ${H(52.4)} C94 ${H(50.4)} 98 ${H(50.2)} 100 ${H(51)} C102 ${H(50.2)} 106 ${H(50.4)} 109 ${H(52.4)} C106 ${H(54)} 103 ${H(53.6)} 100 ${H(53.2)} C97 ${H(53.6)} 94 ${H(54)} 91 ${H(52.4)}Z" fill="#3a3734"/>
        <path d="M92 ${H(52.6)} q4 -1.4 8 -.6 q4 -.8 8 .6" stroke="#a8a49e" stroke-width=".5" fill="none" opacity=".8"/>
        ${mouthOpen?'':''}`;
    }
    function eyes(){
      if(ex==='tired') return `
        <path d="M89.5 ${H(40.6)} q4 1.6 8 0" stroke="#2b1c14" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <path d="M102.5 ${H(40.6)} q4 1.6 8 0" stroke="#2b1c14" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <path d="M90 ${H(43.2)} q3.5 1.4 7 0 M103 ${H(43.2)} q3.5 1.4 7 0" stroke="${skinS}" stroke-width=".8" fill="none" opacity=".6"/>`;
      const smile = ex==='confident'||ex==='celebrate'||ex==='satisfied'||ex==='encouraging';
      const ry = smile ? 1.5 : 2;
      return `
        <ellipse cx="93.5" cy="${H(40.5)}" rx="3.5" ry="${ry}" fill="#f2ece4"/><ellipse cx="106.5" cy="${H(40.5)}" rx="3.5" ry="${ry}" fill="#f2ece4"/>
        <circle cx="93.9" cy="${H(40.6)}" r="${smile?1.35:1.55}" fill="#3a2416"/><circle cx="106.1" cy="${H(40.6)}" r="${smile?1.35:1.55}" fill="#3a2416"/>
        <circle cx="94.4" cy="${H(40.1)}" r=".45" fill="#fff" opacity=".85"/><circle cx="106.6" cy="${H(40.1)}" r=".45" fill="#fff" opacity=".85"/>
        <path d="M89.8 ${H(39)} q3.7 -1.8 7.4 0 M102.8 ${H(39)} q3.7 -1.8 7.4 0" stroke="#4a2f20" stroke-width=".9" fill="none"/>
        ${smile?`<path d="M89.6 ${H(42.6)} q3.9 1.6 7.8 0 M102.6 ${H(42.6)} q3.9 1.6 7.8 0" stroke="${skinS}" stroke-width=".8" fill="none" opacity=".55"/>`:''}`;
    }
    function brows(){
      const b = { confident:[0,0], relaxed:[0,0], tired:[1.2,-0.8], determined:[1.6,1.2], satisfied:[-0.4,0], encouraging:[-0.8,-0.4], celebrate:[-1.4,-0.6] }[ex]||[0,0];
      // [inner lift(+ = lower/angry), outer drop]
      return `<path d="M88.4 ${H(36.4+b[1])} C91 ${H(34.4)} 94.5 ${H(34.2+b[0]*0.3)} 97.6 ${H(35.4+b[0])}" stroke="#2b2622" stroke-width="2.3" fill="none" stroke-linecap="round"/>
        <path d="M111.6 ${H(36.4+b[1])} C109 ${H(34.4)} 105.5 ${H(34.2+b[0]*0.3)} 102.4 ${H(35.4+b[0])}" stroke="#2b2622" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
    }
    function mouth(){
      switch(ex){
        case 'celebrate': return `<path d="M93 ${H(55)} C95 ${H(62)} 105 ${H(62)} 107 ${H(55)} Q100 ${H(56.4)} 93 ${H(55)}Z" fill="#4a1f16"/><path d="M94 ${H(55.4)} Q100 ${H(57)} 106 ${H(55.4)} L105.4 ${H(57)} Q100 ${H(58.2)} 94.6 ${H(57)}Z" fill="#f4f0ea"/>`;
        case 'confident': case 'satisfied': case 'encouraging':
          return `<path d="M93.4 ${H(55)} C95.5 ${H(59.6)} 104.5 ${H(59.6)} 106.6 ${H(55)} Q100 ${H(56.6)} 93.4 ${H(55)}Z" fill="#4a1f16"/><path d="M94.4 ${H(55.4)} Q100 ${H(57)} 105.6 ${H(55.4)} L105 ${H(56.8)} Q100 ${H(57.8)} 95 ${H(56.8)}Z" fill="#f4f0ea"/>`;
        case 'determined': return `<path d="M95 ${H(56)} Q100 ${H(55.4)} 105 ${H(56)}" stroke="#4a2318" stroke-width="1.7" fill="none" stroke-linecap="round"/>`;
        case 'tired': return `<path d="M95.5 ${H(56.6)} Q100 ${H(55.8)} 104.5 ${H(56.6)}" stroke="#4a2318" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
        default: return `<path d="M94.6 ${H(55.6)} Q100 ${H(58.2)} 105.4 ${H(55.6)}" stroke="#4a2318" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
      }
    }
    const head = `<g transform="translate(100 ${y0}) scale(.8) translate(-100 ${-y0}) rotate(${headTilt} 100 ${H(70)})">
      <path d="M90 ${H(58)} C89.5 ${H(68)} 87.5 ${H(76)} 84 ${y0+5} L116 ${y0+5} C112.5 ${H(76)} 110.5 ${H(68)} 110 ${H(58)} Z" fill="#9c6b48"/>
      <path d="M86 ${H(40)} C86 ${H(46)} 84 ${H(48)} 82.4 ${H(46)} C80.6 ${H(44)} 80.6 ${H(38)} 82.6 ${H(36.6)} Z" fill="${skin}"/>
      <path d="M114 ${H(40)} C114 ${H(46)} 116 ${H(48)} 117.6 ${H(46)} C119.4 ${H(44)} 119.4 ${H(38)} 117.4 ${H(36.6)} Z" fill="${skin}"/>
      <path d="M100 ${H(12)} C110.5 ${H(12)} 118 ${H(19)} 118 ${H(32)} C118 ${H(46)} 116 ${H(58)} 111 ${H(64)} C107 ${H(68.5)} 103.5 ${H(70)} 100 ${H(70)} C96.5 ${H(70)} 93 ${H(68.5)} 89 ${H(64)} C84 ${H(58)} 82 ${H(46)} 82 ${H(32)} C82 ${H(19)} 89.5 ${H(12)} 100 ${H(12)}Z" fill="url(#${u}hd)"/>
      <ellipse cx="95" cy="${H(19)}" rx="8" ry="4.2" fill="#fff" opacity=".22"/>
      <path d="M90 ${H(29)} q10 -2.4 20 0" stroke="${skinS}" stroke-width=".6" fill="none" opacity="${tired?'.5':'.25'}"/>
      ${beard()}
      <path d="M100 ${H(40)} C99 ${H(44)} 97.4 ${H(47)} 96.6 ${H(48.6)} C98 ${H(50.2)} 102 ${H(50.2)} 103.4 ${H(48.6)}" stroke="${skinS}" stroke-width="1" fill="none" opacity=".85"/>
      <path d="M96.6 ${H(48.6)} q1.4 .8 2.2 .2 M103.4 ${H(48.6)} q-1.4 .8 -2.2 .2" stroke="#5a3826" stroke-width=".8" fill="none"/>
      ${eyes()}${brows()}${mouth()}
    </g>`;

    // ======================== ASSEMBLE ========================
    const breath = ex==='determined'||ex==='tired' ? '1.6s' : '4s';
    const front = arm(-1), back = arm(1);
    const handsUp = ex==='celebrate';
    const body = `
      ${back}
      ${leg(-1)}${leg(1)}
      ${bottomsSvg()}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -0.8;0 0" dur="${breath}" repeatCount="indefinite"/>
        ${torsoSkin}${garment()}${vest()}
        ${head}
      </g>
      ${front}`;
    const defs = `<defs>
      <linearGradient id="${u}sk" x1="0" x2="1"><stop offset="0" stop-color="${skinH}"/><stop offset=".5" stop-color="#b57d53"/><stop offset="1" stop-color="#8d5c3c"/></linearGradient>
      <radialGradient id="${u}hd" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="#d9a679"/><stop offset=".55" stop-color="#b57d53"/><stop offset="1" stop-color="#875737"/></radialGradient>
      <linearGradient id="${u}tp" x1="0" x2="1"><stop offset="0" stop-color="${topColL}"/><stop offset=".5" stop-color="${topCol}"/><stop offset="1" stop-color="${top==='gi'?'#0b0b0d':NAVY_D}"/></linearGradient>
      <linearGradient id="${u}bt" x1="0" x2="1"><stop offset="0" stop-color="#2c4166"/><stop offset="1" stop-color="#172640"/></linearGradient>
      <linearGradient id="${u}bd" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3b3835"/><stop offset=".55" stop-color="#55514c"/><stop offset="1" stop-color="#7d7973"/></linearGradient>
      <radialGradient id="${u}bl"><stop offset="0" stop-color="#5b7cb0" stop-opacity=".45"/><stop offset="1" stop-color="#5b7cb0" stop-opacity="0"/></radialGradient>
    </defs>`;
    const vb = view==='bust' ? '68 18 64 64' : '0 0 200 300';
    const place = p.place ? ` x="${p.place.x}" y="${p.place.y}" width="${p.place.size}" height="${p.place.size}"` : '';
    return `<svg viewBox="${vb}"${place} class="fifty-svg" role="img" aria-label="Fifty, ${ex}, dressed for ${outfit}">${defs}
      ${view==='bust'?'':`<ellipse cx="100" cy="284" rx="${44+mass*8}" ry="5" fill="#000" opacity=".14"/>`}
      ${body}
    </svg>`;
  }

  window.FiftyRig = { svg };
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

  // Body volumes from real numbers. Ranges are anchored on Omar's own scale:
  // ~190 lb lean to ~235 lb; 12–30% body fat; 140–170 lb lean mass.
  function build(d, hist){
    const w=smoothedWeight(d,hist), bf=metric(d,'DEXA Body Fat'), lm=metric(d,'Lean Mass');
    if(!w&&!bf&&!lm) return {build:{mass:.5,fat:.5,muscle:.5}, src:null};
    const mass = w ? clamp((w.value-190)/45,0,1) : .5;
    const fat = bf&&bf.value ? clamp((bf.value-12)/18,0,1) : .5;
    const muscle = lm&&lm.value ? clamp((lm.value-140)/30,0,1) : .5;
    return {build:{mass,fat,muscle}, src:{weight:w, bodyFat:bf&&bf.value?{value:bf.value,date:bf.date}:null, lean:lm&&lm.value?{value:lm.value,date:lm.date}:null}};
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
    if(!day) return {outfit:'recovery', why:'nothing scheduled'};
    if(/full rest|no training|^\s*Recovery/i.test(text) || day.pillar==='Recovery') return {outfit:'recovery', why:'rest day'};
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
    let expression='relaxed', why='normal day';
    if(ms){ expression='celebrate'; why=`milestone: ${ms}`; }
    else if(doneToday && (+td.day.mileage||0)>=10){ expression='celebrate'; why=`${td.day.mileage} mi done today`; }
    else if(doneToday){ expression='satisfied'; why='today’s session is done'; }
    else if(r.level==='poor'){ expression='tired'; why=r.notes.join(', '); }
    else if(missedYesterday){ expression='encouraging'; why='yesterday’s session didn’t get logged'; }
    else if(highLoad){ expression='determined'; why= hard ? 'big session on the plan' : `${Math.round(t.load7)} mi in the last 7 days`; }
    else if(r.level==='good'){ expression='confident'; why=r.notes.join(', ')||'well recovered'; }
    return {params:{build:b.build, outfit:o.outfit, expression}, why:{expression:why, outfit:o.why}, src:b.src, recovery:r, today:td, load7:t&&t.load7};
  }

  window.FiftyState = { derive, smoothedWeight };
})();
