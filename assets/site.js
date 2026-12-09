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
    /* the link goes as its own field so Messenger and others draw the preview card */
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

  /* home: a country road through the rice field, stopping at each of the five topic cards */
  const field=document.getElementById('scene');
  if(field){
    const sv=document.getElementById('sv');
    const sky=field.querySelector('.sky');
    const cards=[...field.querySelectorAll('.topics a')];
    const f1=v=>v.toFixed(1);
    const fitQ=matchMedia('(min-width:760px) and (min-height:500px)');
    const walkers=(x,y)=>`<g style="fill:var(--fig);stroke:var(--fig)">
      <ellipse cx="${f1(x-8)}" cy="${f1(y+1)}" rx="8" ry="2" style="stroke:none;opacity:.18"/>
      <ellipse cx="${f1(x+12)}" cy="${f1(y+1)}" rx="8" ry="2" style="stroke:none;opacity:.18"/>
      <g transform="translate(${f1(x-8)} ${f1(y)})"><circle cx="0" cy="-34" r="5.5" style="stroke:none"/><rect x="-5" y="-28" width="10" height="17" rx="5" style="stroke:none"/><path d="M-2 -12 L-5 0 M2 -12 L6 0 M3 -24 L13 -19" style="fill:none;stroke-width:3.2;stroke-linecap:round"/></g>
      <g transform="translate(${f1(x+12)} ${f1(y)})"><circle cx="3" cy="-29" r="5" style="stroke:none"/><rect x="-4" y="-24" width="9" height="15" rx="4.5" transform="rotate(12 0 -16)" style="stroke:none"/><path d="M-1 -10 L-3 0 M3 -10 L5 0 M4 -19 L11 -14 L13 0" style="fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round"/></g>
    </g>`;
    /* smooth curve through points (Catmull-Rom as cubic Bezier) */
    const curve=P=>{
      let d=`M ${f1(P[0][0])} ${f1(P[0][1])}`;
      for(let i=0;i<P.length-1;i++){
        const p0=P[Math.max(i-1,0)],p1=P[i],p2=P[i+1],p3=P[Math.min(i+2,P.length-1)];
        d+=` C ${f1(p1[0]+(p2[0]-p0[0])/6)} ${f1(p1[1]+(p2[1]-p0[1])/6)}, ${f1(p2[0]-(p3[0]-p1[0])/6)} ${f1(p2[1]-(p3[1]-p1[1])/6)}, ${f1(p2[0])} ${f1(p2[1])}`;
      }
      return d;
    };
    /* on a computer, the picture takes the height left on the screen */
    const fit=()=>{
      if(!fitQ.matches){sky.style.height='';return;}
      const head=document.querySelector('header.top'),foot=document.querySelector('footer');
      const used=head.offsetHeight+(field.offsetHeight-sky.offsetHeight)+foot.querySelector('.wrap').offsetHeight+parseFloat(getComputedStyle(foot).marginTop)+1;
      const h=Math.round(Math.min(300,Math.max(96,innerHeight-used)));
      if(Math.abs(h-sky.offsetHeight)>1)sky.style.height=h+'px';
    };
    const draw=()=>{
      const W=field.clientWidth,H=field.clientHeight;
      if(!W||!H||!cards.length)return;
      const fr=field.getBoundingClientRect();
      const R=cards.map(c=>{const r=c.getBoundingClientRect();return {x:r.left-fr.left,y:r.top-fr.top,w:r.width,h:r.height};});
      const row=Math.abs(R[0].y-R[R.length-1].y)<4;
      const rw=row?16:12;
      let P,start,end,horizon,band=H;
      if(row){
        const wv=[10,-2,4,-6,2];
        P=R.map((r,i)=>[r.x+r.w/2,r.y-24+wv[i%5]]);
        horizon=Math.max(24,Math.min(R[0].y*.45,Math.min(...P.map(p=>p[1]))-40));
        start=[-20,P[0][1]+26];end=[W+20,P[P.length-1][1]-18];
      }else{
        /* phone: a small field at the top; the road leaves it and runs down past each topic */
        const gx=R[0].x-16;
        band=R[0].y-4;
        P=R.map(r=>[gx,r.y+r.h/2]);
        horizon=Math.max(24,band*.42);
        const last=R[R.length-1];
        start=[Math.min(W*.72,gx+230),horizon+10];end=[gx,last.y+last.h-6];
        P=[[gx+30,band-14],...P];
      }
      const rows=(()=>{let s='',y=horizon+6,gap=5,k=0;while(y<band+10&&k<80){s+=`<path d="M-10 ${f1(y)} Q ${f1(W/2)} ${f1(y-8+k*.3)} ${W+10} ${f1(y+3)}" style="fill:none;stroke:var(--row);stroke-width:${Math.min(3.4,1+k*.12).toFixed(2)};opacity:${Math.min(.5,.18+k*.02).toFixed(2)}"/>`;y+=gap;gap=Math.min(row?18:26,gap*1.16+.6);k++;}return s;})();
      const d=curve([start,...P,end]);
      const sr=Math.min(28,Math.max(14,W*.03));
      sv.setAttribute('viewBox',`0 0 ${W} ${H}`);
      sv.setAttribute('preserveAspectRatio','none');
      sv.innerHTML=`<defs>
        <linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
        <linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--f1)"/><stop offset="1" style="stop-color:var(--f2)"/></linearGradient>
      </defs>
      <rect width="${W}" height="${f1(horizon+40)}" fill="url(#gs)"/>
      <circle cx="${f1(W*.84)}" cy="${f1(Math.max(sr+6,horizon*.42))}" r="${f1(sr)}" style="fill:var(--sun)"/>
      <path d="M0 ${f1(horizon-6)} C ${f1(W*.18)} ${f1(horizon-36)}, ${f1(W*.34)} ${f1(horizon-26)}, ${f1(W*.5)} ${f1(horizon-14)} S ${f1(W*.82)} ${f1(horizon-42)}, ${W} ${f1(horizon-22)} V ${f1(horizon+20)} H0Z" style="fill:var(--hill1)"/>
      <path d="M0 ${f1(horizon+2)} C ${f1(W*.25)} ${f1(horizon-16)}, ${f1(W*.45)} ${f1(horizon-8)}, ${f1(W*.62)} ${f1(horizon-4)} S ${f1(W*.9)} ${f1(horizon-14)}, ${W} ${f1(horizon-8)} V ${f1(horizon+20)} H0Z" style="fill:var(--hill2)"/>
      <path d="M0 ${f1(horizon+6)} Q ${f1(W/2)} ${f1(horizon-4)} ${W} ${f1(horizon+6)} V ${f1(band)} H0Z" fill="url(#gf)"/>
      ${row?rows:`<clipPath id="cb"><rect width="${W}" height="${f1(band)}"/></clipPath><g clip-path="url(#cb)">${rows}</g>`}
      <path id="road" d="${d}" style="fill:none;stroke:var(--road);stroke-width:${rw};stroke-linecap:round"/>
      <path d="${d}" style="fill:none;stroke:var(--f2);stroke-width:1.5;stroke-dasharray:2 10;opacity:.45"/>`;
      const road=sv.querySelector('#road');
      const L=road.getTotalLength();
      let st='';
      const wp=road.getPointAtLength(L*(row?.03:.02));
      if(row)st+=walkers(wp.x,wp.y-rw*.2);
      else st+=`<g transform="translate(${f1(wp.x+2)} ${f1(wp.y-2)}) scale(-.8,.8)">${walkers(0,0)}</g>`;
      const S=row?P:P.slice(1);
      S.forEach((p,i)=>{st+=`<circle class="dot" data-i="${i}" cx="${f1(p[0])}" cy="${f1(p[1])}" r="${row?9:8}"/>`;});
      sv.insertAdjacentHTML('beforeend',st);
    };
    const redo=()=>{fit();draw();};
    new ResizeObserver(draw).observe(field);
    addEventListener('resize',fit);
    redo();
    if(document.fonts)document.fonts.ready.then(redo);
    cards.forEach((c,i)=>{
      const on=v=>{const d=sv.querySelector(`.dot[data-i="${i}"]`);if(d)d.classList.toggle('on',v);};
      c.addEventListener('mouseenter',()=>on(true));c.addEventListener('mouseleave',()=>on(false));
      c.addEventListener('focus',()=>on(true));c.addEventListener('blur',()=>on(false));
    });
  }

}
