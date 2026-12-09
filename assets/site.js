{
  /* on the live site, show short addresses (/aging rather than /aging.html) */
  if(location.hostname==='lifeslowclinic.github.io'&&/\.html$/.test(location.pathname)){
    const p=location.pathname.replace(/index\.html$/,'').replace(/\.html$/,'');
    try{history.replaceState(history.state,'',p+location.search+location.hash)}catch(_){}
  }

  /* old links such as /#frailty now open that topic's page */
  const hs=location.hash.slice(1);
  if(document.getElementById('scene')&&['aging','frailty','meds','dementia','palliative'].includes(hs))location.replace(hs+'.html');

  /* share: LINE link is in the page; the phone's own share sheet when available */
  document.querySelectorAll('.share .more').forEach(b=>{
    if(!navigator.share)return;
    b.hidden=false;
    b.addEventListener('click',()=>navigator.share({title:document.title,text:b.dataset.text,url:b.dataset.url}).catch(()=>{}));
  });

  const chips=[...document.querySelectorAll('.chip')];
  chips.forEach(c=>c.addEventListener('click',()=>{
    document.body.dataset.f=c.dataset.f;
    chips.forEach(x=>x.setAttribute('aria-pressed',x===c?'true':'false'));
  }));

  /* back button: return to the home page where the reader left it, when they came from there */
  const back=document.querySelector('[data-back]');
  if(back)back.addEventListener('click',e=>{
    try{
      const r=document.referrer&&new URL(document.referrer);
      const home=new URL(back.getAttribute('href'),location.href);
      if(r&&r.origin===location.origin&&r.pathname.replace(/index\.html$/,'')===home.pathname.replace(/index\.html$/,'')&&history.length>1){e.preventDefault();history.back();}
    }catch(_){}
  });

  const fig=document.getElementById('scene');
  if(fig){
    const ST=[['aging','活得健康'],['frailty','腳有力氣'],['meds','藥吃得對'],['dementia','顧好記性'],['palliative','照顧到家']]
      .map(([id,n])=>({id,n}));
    const TS=[.12,.31,.5,.69,.88];
    const sv=document.getElementById('sv');
    const f1=v=>v.toFixed(1);
    const walkers=(x,y)=>`<g style="fill:var(--fig);stroke:var(--fig)">
      <ellipse cx="${f1(x-8)}" cy="${f1(y+1)}" rx="8" ry="2" style="stroke:none;opacity:.18"/>
      <ellipse cx="${f1(x+12)}" cy="${f1(y+1)}" rx="8" ry="2" style="stroke:none;opacity:.18"/>
      <g transform="translate(${f1(x-8)} ${f1(y)})"><circle cx="0" cy="-34" r="5.5" style="stroke:none"/><rect x="-5" y="-28" width="10" height="17" rx="5" style="stroke:none"/><path d="M-2 -12 L-5 0 M2 -12 L6 0 M3 -24 L13 -19" style="fill:none;stroke-width:3.2;stroke-linecap:round"/></g>
      <g transform="translate(${f1(x+12)} ${f1(y)})"><circle cx="3" cy="-29" r="5" style="stroke:none"/><rect x="-4" y="-24" width="9" height="15" rx="4.5" transform="rotate(12 0 -16)" style="stroke:none"/><path d="M-1 -10 L-3 0 M3 -10 L5 0 M4 -19 L11 -14 L13 0" style="fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round"/></g>
    </g>`;

    const draw=()=>{
      const W=fig.clientWidth,H=fig.clientHeight;
      if(!W||!H)return;
      const wide=W>=600;
      const rw=wide?18:13;
      const sr=Math.min(28,Math.max(16,W*.03));
      let rows='';
      for(let k=0;k<14;k++){
        const y=H*.56+H*.46*((k/13)**1.7);
        rows+=`<path d="M-10 ${f1(y)} Q ${f1(W/2)} ${f1(y-10+k)} ${W+10} ${f1(y+3)}" style="fill:none;stroke:var(--row);stroke-width:${(1+k*.16).toFixed(2)};opacity:${(.18+k*.025).toFixed(2)}"/>`;
      }
      const d=`M -20 ${f1(H*.93)} C ${f1(W*.22)} ${f1(H)}, ${f1(W*.3)} ${f1(H*.66)}, ${f1(W*.5)} ${f1(H*.72)} S ${f1(W*.8)} ${f1(H*.82)}, ${W+20} ${f1(H*.62)}`;
      sv.setAttribute('viewBox',`0 0 ${W} ${H}`);
      sv.innerHTML=`<defs>
        <linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
        <linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--f1)"/><stop offset="1" style="stop-color:var(--f2)"/></linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#gs)"/>
      <circle cx="${f1(W*.84)}" cy="${f1(H*.22)}" r="${f1(sr)}" style="fill:var(--sun)"/>
      <path d="M0 ${f1(H*.5)} C ${f1(W*.18)} ${f1(H*.3)}, ${f1(W*.34)} ${f1(H*.36)}, ${f1(W*.5)} ${f1(H*.45)} S ${f1(W*.82)} ${f1(H*.27)}, ${W} ${f1(H*.4)} V ${f1(H*.62)} H0Z" style="fill:var(--hill1)"/>
      <path d="M0 ${f1(H*.57)} C ${f1(W*.25)} ${f1(H*.45)}, ${f1(W*.45)} ${f1(H*.5)}, ${f1(W*.62)} ${f1(H*.53)} S ${f1(W*.9)} ${f1(H*.46)}, ${W} ${f1(H*.5)} V ${f1(H*.66)} H0Z" style="fill:var(--hill2)"/>
      <path d="M0 ${f1(H*.56)} Q ${f1(W/2)} ${f1(H*.49)} ${W} ${f1(H*.56)} V ${H} H0Z" fill="url(#gf)"/>
      ${rows}
      <path id="road" d="${d}" style="fill:none;stroke:var(--road);stroke-width:${rw};stroke-linecap:round"/>
      <path d="${d}" style="fill:none;stroke:var(--f2);stroke-width:1.5;stroke-dasharray:2 10;opacity:.45"/>`;
      const road=sv.querySelector('#road');
      const L=road.getTotalLength();
      let st='';
      if(wide){const p=road.getPointAtLength(L*.045);st+=walkers(p.x,p.y-rw*.2);}
      ST.forEach((s,i)=>{
        const p=road.getPointAtLength(L*TS[i]);
        const up=wide||i%2===0;
        const lw=s.n.length*15+8;
        const lx=Math.min(Math.max(p.x,lw/2+8),W-lw/2-8);
        const ly=up?p.y-20:p.y+31;
        st+=`<a href="${s.id}.html" class="st" aria-label="${s.n}"><circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="22" style="fill:transparent"/><circle class="dot" cx="${f1(p.x)}" cy="${f1(p.y)}" r="9"/><text class="lbt" x="${f1(lx)}" y="${f1(ly)}" text-anchor="middle">${s.n}</text></a>`;
      });
      sv.insertAdjacentHTML('beforeend',st);
    };
    new ResizeObserver(draw).observe(fig);
  }

}
