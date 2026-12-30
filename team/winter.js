'use strict';
function startCollection(media){
  const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
  const tiles=$$('.tile'), limit=tiles.length, modal=$('#viewer'), gift=$('.scene'), cover=$('.face.cover'), caption=$('#modal-heading'), pic=$('.hero'), final=$('.finale'), turn=$('.rotor'), stage=$('.stage'), flare=$('.flare');
  const extra=$('#extra'), back=$('#back'), previous=$('#prev'), next=$('#next');
  const pref=window.matchMedia('(prefers-reduced-motion: reduce)');
  const record='wl-collection-v1';
  const restored=()=>{try{const a=JSON.parse(localStorage.getItem(record));if(Array.isArray(a))return a.filter(i=>Number.isInteger(i)&&i>=0&&i<limit)}catch{}return []};
  const demoOnly=Boolean($('#standalone'));
  const found=new Set(demoOnly?[]:restored());
  let current=-1,from=null,clear=()=>{},jobs=[],waiting=false,completion=false;
  const displayed=()=>[...found].sort((a,b)=>a-b);
  function paint(i){
    const t=tiles[i];t.classList.add('seen');
    const art=t.querySelector('.art');art.hidden=false;t.setAttribute('aria-label','Ачивка · '+art.dataset.person);
  }
  if(media){
    media.start(displayed(),i=>{ if(found.has(i))paint(i); });
  }else for(const i of found)paint(i);
  for(let i=0;i<limit;i++)$('.marks').append(document.createElement('i'));
  function update(){
    const n=found.size;
    $$('.marks i').forEach((el,i)=>el.classList.toggle('lit',i<n));
    $('#counter').textContent=['Откр'+'ыто',n,'из',limit].join(' ');
    extra.hidden=n!==limit;
  }
  if(!demoOnly)update();
  if(!pref.matches){
    for(let i=0;i<108;i++){
      const s=document.createElement('i');
      s.className='star';s.style.cssText='--x:'+Math.random()*100+'%;--y:'+Math.random()*100+'%;--d:'+(i%8===7?8:1+Math.random()*2.2)+'px;--o:'+(Math.random()*.55+.22)+';--t:'+(2+Math.random()*4)+'s;--lag:-'+Math.random()*5+'s';
      $('.snow').appendChild(s);
    }
  }
  function scatter(origin,duration){
    const canvas=gift.querySelector('canvas'), pen=canvas.getContext('2d');
    if(!pen)return ()=>{};
    const px=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(innerWidth*px);canvas.height=Math.round(innerHeight*px);
    pen.scale(px,px);
    const x=origin.left+origin.width/2,y=origin.top+origin.height*.47;
    const pieces=Array.from({length:136},(_,i)=>{
      const a=Math.random()*Math.PI*2, speed=(.6+Math.random()*1.5)*origin.width;
      return {dx:Math.cos(a)*speed,dy:Math.sin(a)*speed,lag:Math.random()*.11,
        size:Math.random()*2+.7,shine:i%6===0,drag:1.4+Math.random()*2.1,
        color:['#fff0be','#ffcd65','#fffce9','#ffb83d'][i%4]};
    });
    let frame;const start=performance.now();
    function tick(now){
      const t=(now-start)/duration;
      pen.clearRect(0,0,canvas.width/px,canvas.height/px);
      for(const p of pieces){
        const age=(t-.26-p.lag)*1.8;if(age<0||age>=1)continue;
        const d=1-Math.pow(1-age,p.drag),u=x+p.dx*d,v=y+p.dy*d+age*age*origin.height*.28;
        const r=p.size*(1-age*.7);
        pen.globalAlpha=Math.min(1,age*12,(1-age)*2.4);pen.fillStyle=p.color;
        pen.shadowColor=p.color;pen.shadowBlur=p.shine?10:4;
        pen.beginPath();
        if(p.shine){
          for(let j=0;j<8;j++){
            const a=j*Math.PI/4+age*.74, rad=j%2?r*.8:r*4;
            pen.lineTo(u+Math.cos(a)*rad,v+Math.sin(a)*rad);
          }
        }else pen.arc(u,v,r,0,2*Math.PI);
        pen.fill();
      }
      if(t<1)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>{cancelAnimationFrame(frame);canvas.width=canvas.height=1;};
  }

  function cancel(){
    clear();clear=()=>{};jobs.forEach(a=>a.cancel());jobs=[];
  }
  function play(el,frames,duration,easing='ease-out',delay=0){
    const a=el.animate(frames,{duration,easing,delay,fill:'backwards'});jobs.push(a);return a;
  }
  function animate(fresh,special){
    cancel();
    if(pref.matches||!turn.animate)return;
    try{
      if(!fresh&&!special){play(pic,[{opacity:.1,transform:'scale(.966)'},{opacity:1,transform:'none'}],210);return}
      const ms=special?1570:1040;
      play(turn,[
        {transform:'rotateY(0) rotateZ(0) scale(.81)',offset:0,easing:'ease-out'},
        {transform:'rotateY(13deg) rotateZ(-3deg) scale(.94)',offset:.16,easing:'cubic-bezier(.55,0,.9,.45)'},
        {transform:'rotateY(-90deg) rotateZ(2deg) scale(1.06)',offset:.45,easing:'cubic-bezier(.06,.6,.31,1)'},
        {transform:'rotateY(-188deg) rotateZ(1deg) scale(1.03)',offset:.78,easing:'ease-out'},
        {transform:'rotateY(-180deg) rotateZ(0) scale(1)',offset:1}
      ],ms,'linear');
      play(flare,[{opacity:0},{opacity:0,offset:.21},{opacity:.83,offset:.44},{opacity:0,offset:.75},{opacity:0}],ms,'linear');
      clear=scatter(stage.getBoundingClientRect(),ms*1.35);
      if(special){
        $$('.spark').forEach((el,k)=>play(el,[
          {opacity:0,transform:'scale(.42)'},{opacity:1,transform:'scale(1.02)',offset:.33},
          {opacity:0,transform:'scale(1.22)'}
        ],630,'ease-in-out',840+105*k));
        play($('.jewel'),[
          {opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1.12)',offset:.29},
          {opacity:0,transform:'scale(1.4)'}
        ],1040,'ease-out',2200);
        play($('.gleam'),[
        {transform:'translateX(-135%)',opacity:0},{opacity:1,offset:.34},
        {opacity:.78,offset:.67},{transform:'translateX(135%)',opacity:0}
        ],1090,'ease-in-out',2170);
      }
    }catch{cancel();console.warn('Не удалось показать эффект открытия')}
  }
  pref.addEventListener?.('change',cancel);
  function sync(){
    const one=found.size<2 || current===limit || waiting;
    previous.hidden=next.hidden=one;
    const team=current===limit;
    gift.classList.toggle('team',team);
    saveCard.hidden=!team;
    if(team)prepareDownload();
    back.textContent=waiting?'Вся команда в сборе ✦':demoOnly?'Ещё раз':'К коллекции';
  }
  function show(i){
    const special=i===limit;
    if(special&&found.size!==limit)return;
    if(!special&&!tiles[i])return;
    if(media&&!media.ready(i,()=>show(i)))return;
    if(!modal.open)from=document.activeElement;
    const fresh=!found.has(i);
    current=i;
    pic.hidden=special;final.hidden=!special;
    if(special){
      cover.replaceChildren();caption.textContent='The Legendary Team · Командная ачивка';waiting=false;completion=true;
    }else{
      const t=tiles[i], art=t.querySelector('img');
      cover.innerHTML=t.querySelector('.cover').innerHTML;
      cover.querySelectorAll('svg').forEach(svg=>{
        const slot=svg.parentNode;slot.innerHTML=svg.outerHTML.replaceAll('die','flipdie');
      });
      pic.src=art.src;pic.alt=art.alt;caption.textContent=art.dataset.person;
      if(fresh){
        const priorY=t.getBoundingClientRect().top;
        found.add(i);waiting=found.size===limit;paint(i);update();
        if(media)media.advance(found.size);
        if(waiting)window.scrollBy(0,t.getBoundingClientRect().top-priorY);
        try{localStorage.setItem(record,JSON.stringify(displayed()))}catch{}
      }
    }
    sync();
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;animate(fresh,special);
    if(waiting||special)back.focus({preventScroll:true});
  }
  const browse=d=>{
    if(current===limit||waiting||found.size<2)return;
    const list=displayed();show(list[(list.indexOf(current)+d+list.length)%list.length]);
  };
  const card=$('.team-card'),saveCard=$('#save-card');
  function prepareDownload(){
    if(saveCard.hasAttribute('href'))return;
    if(media){saveCard.href=card.src;return}
    try{
      const data=card.src,part=data.indexOf(',')+1,blocks=[];
      for(let j=part;j<data.length;j+=65536){
        const bin=atob(data.slice(j,j+65536)),b=new Uint8Array(bin.length);
        for(let i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);
        blocks.push(b);
      }
      saveCard.href=URL.createObjectURL(new Blob(blocks,{type:'image/png'}));
    }catch{saveCard.href=card.src}
  }
  tiles.forEach((t,i)=>t.addEventListener('click',()=>show(i)));
  function leave(ask=true){
    if(waiting&&ask){show(limit);return}
    if(media)media.dismiss();
    if(waiting)completion=true;
    waiting=false;cancel();modal.close();
    if(completion){extra.focus({preventScroll:true});extra.scrollIntoView({block:'center',behavior:pref.matches?'instant':'smooth'});completion=false}
    else if(from?.isConnected)from.focus({preventScroll:true});
  }
  previous.addEventListener('click',()=>browse(-1));next.addEventListener('click',()=>browse(1));
  extra.addEventListener('click',()=>show(limit));back.addEventListener('click',()=>demoOnly?show(limit):leave());
  $('.close').addEventListener('click',()=>leave(false));
  modal.addEventListener('cancel',e=>{e.preventDefault();leave(false)});
  gift.addEventListener('click',e=>{if(e.target===gift)leave(false)});
  modal.addEventListener('keydown',e=>{if(e.key==='ArrowRight')browse(1);if(e.key==='ArrowLeft')browse(-1)});
}

'use strict';
(()=>{
  const welcome=document.querySelector('#welcome');
  const retry=welcome.querySelector('#retry');
  const notice=welcome.querySelector('#notice');
  const heading=welcome.querySelector('#heading');
  const invalid=()=>{
    welcome.classList.remove('busy');retry.hidden=true;
    heading.textContent='Не получилось открыть';
    notice.textContent='Вернись к поздравлению в командном чате и нажми на ссылку ещё раз.';
  };
  addEventListener('hashchange',()=>location.reload());
  let secret=location.hash.slice(1);
  if(!secret)return;
  try{history.replaceState(null,'',location.pathname)}catch{}
  if(!/^[A-Za-z0-9_-]{43}$/.test(secret))return invalid();
  if(!window.isSecureContext||!window.crypto?.subtle||!window.HTMLDialogElement){
    heading.textContent='Открой в браузере';
    notice.textContent='Открой полную ссылку из поздравления в новой версии Safari, Chrome или Firefox.';
    return;
  }
  let key;
  async function load(name,maximum){
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),90000);
    try{
      const response=await fetch('./'+name+'.bin',{
        credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal
      });
      if(!response.ok||Number(response.headers.get('Content-Length'))>maximum)throw new Error('transfer');
      const sealed=new Uint8Array(await response.arrayBuffer());
      if(sealed.length<29||sealed.length>maximum)throw new Error('transfer');
      return await crypto.subtle.decrypt({
        name:'AES-GCM',iv:sealed.subarray(0,12),tagLength:128,
        additionalData:new TextEncoder().encode('winterloot-team-v1:'+name)
      },key,sealed.subarray(12));
    }finally{clearTimeout(timeout)}
  }
  function images(){
    const items=[...document.querySelectorAll('.tile .art'),document.querySelector('.team-card')];
    const dialog=document.querySelector('#viewer');
    const pending=new Map(),loaded=new Set();
    const toast=document.createElement('div');
    toast.setAttribute('role','status');
    let active=0,delay,onReady;
    const final=items.length-1,saveData=Boolean(navigator.connection?.saveData);
    async function acquire(i){
      const team=i===final;
      const body=await load(team?'bonus':String(i+1).padStart(2,'0'),(team?12:2)*1024*1024);
      const url=URL.createObjectURL(new Blob([body],{type:team?'image/png':'image/webp'}));
      const img=items[i];
      try{
        img.src=url;
        await img.decode();
        if(img.naturalWidth!==(team?1792:692)||img.naturalHeight!==(team?2688:1021))throw new Error('size');
      }catch(e){img.removeAttribute('src');URL.revokeObjectURL(url);throw e}
      loaded.add(i);
      if(!team)onReady(i);
    }
    function get(i){
      if(loaded.has(i))return Promise.resolve();
      if(!pending.has(i))pending.set(i,acquire(i).finally(()=>pending.delete(i)));
      return pending.get(i);
    }
    function dismiss(){
      active++;
      clearTimeout(delay);
      toast.remove();
    }
    function announce(text,again){
      const status=document.createElement('span');status.textContent=text;
      toast.className='fetch-status'+(again?'':' wait');toast.replaceChildren(status);
      if(again){
        const button=document.createElement('button');button.type='button';
        button.className='return';button.textContent='Повторить';button.onclick=again;
        const close=document.createElement('button');close.type='button';close.className='round';
        close.setAttribute('aria-label','Скрыть сообщение');close.textContent='×';close.onclick=dismiss;
        toast.append(button,close);
      }
      (dialog.open?dialog:document.body).append(toast);
    }
    function ready(i,open){
      dismiss();
      if(loaded.has(i))return true;
      const serial=active;
      delay=setTimeout(()=>announce(i===final?'Загружаю командную ачивку…':'Загружаю карточку…'),170);
      get(i).then(()=>{
        if(active===serial)open();
      },()=>{
        if(active!==serial)return;
        clearTimeout(delay);
        announce('Не удалось загрузить карту. Проверь интернет.',open);
      });
      return false;
    }
    function advance(count){
      if(!saveData&&count>=6)get(final).catch(()=>{});
    }
    function start(seen,paint){
      onReady=paint;
      const queue=seen.slice();
      if(!saveData)for(let i=0;i<final;i++)if(!seen.includes(i))queue.push(i);
      // The selected card can load immediately, even during background loading.
      async function prefetch(){
        while(queue.length){
          const i=queue.shift();
          try{await get(i)}catch{/* A tap will retry, without recording an unopened card. */}
        }
      }
      prefetch();prefetch();advance(seen.length);
    }
    return {start,ready,advance,dismiss};
  }
  async function unlock(){
    retry.hidden=true;
    welcome.classList.add('busy');
    heading.textContent='Открываю коллекцию';
    notice.textContent='Раскладываю карточки…';
    if(!key){
      try{
        const bytes=Uint8Array.from(atob(secret.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0));
        if(btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')!==secret)return invalid();
        key=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt']);
        bytes.fill(0);secret='';
      }catch{return invalid()}
    }
    let html;
    try{html=new TextDecoder('utf-8',{fatal:true}).decode(await load('cards',160*1024))}
    catch(error){
      if(error.name==='OperationError')return invalid();
      welcome.classList.remove('busy');heading.textContent='Загрузка прервалась';
      notice.textContent='Проверь соединение и попробуй ещё раз.';retry.hidden=false;return;
    }
    // This is a fixed, authenticated fragment built from the approved offline page.
    // Do not execute code or follow URLs supplied by a data file.
    const template=document.createElement('template');template.innerHTML=html;
    const content=template.content;
    if(content.children.length!==2||!content.querySelector('main')||!content.querySelector('dialog#viewer')||
       content.querySelectorAll('.tile .art').length!==12||content.querySelectorAll('.team-card').length!==1||
       content.querySelector('script,style,link,meta,form,base,iframe,object,embed,[href],[src],[srcset]')||
       [...content.querySelectorAll('*')].some(e=>e.getAttributeNames().some(a=>/^on/i.test(a))))return invalid();
    welcome.replaceWith(content);
    startCollection(images());
  }
  retry.addEventListener('click',unlock);
  unlock();
})();
