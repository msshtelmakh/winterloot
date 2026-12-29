function pngBlob(src) {
  const raw=atob(src.split(',')[1]);
  const bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++) bytes[i]=raw.charCodeAt(i);
  return new Blob([bytes],{type:'image/png'});
}
// Native details remains usable when JavaScript is unavailable.
(() => {
  const gift=document.getElementById('gift'), summary=gift.querySelector('summary');
  const present=gift.querySelector('.present'), flight=gift.querySelector('.flight');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=()=>!preference.matches && typeof flight.animate==='function';
  const save=document.getElementById('save');
  save.href=URL.createObjectURL(pngBlob(document.getElementById('art').getAttribute('href')));
  const front=gift.querySelector('.front img');
  front.src=document.getElementById('share').dataset.award;
  const dust=gift.querySelector('.dust');
  if(motion()){
    for(let i=0;i<118;i++){
      const spark=document.createElement('i'), star=i%11===0;
      if(star)spark.className='star';
      spark.style.cssText='--x:'+Math.random()*100+'%;--y:'+Math.random()*100+'%;--s:'+(star?6+Math.random()*8:1+Math.random()*2)+'px;--o:'+(Math.random()*.58+.28)+';--t:'+(2+Math.random()*4)+'s;--d:'+(-Math.random()*6)+'s';
      dust.appendChild(spark);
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
  function destination(){
    const a=gift.querySelector('.award').getBoundingClientRect();
    if(a.width)return a;
    const r=gift.querySelector('.desktop').getBoundingClientRect(),s=r.width/1199;
    return {left:r.left,top:r.top+69*s,width:692*s,height:1021*s};
  }
  let busy=false;
  async function reveal(){
    if(busy)return;
    busy=true;window.scrollTo(0,0);
    const jobs=[];let clear=()=>{};
    const finish=()=>jobs.forEach(a=>a.finish());
    // Mobile browsers change height when the address bar retracts.
    const width=window.innerWidth;
    const onResize=()=>{if(Math.abs(window.innerWidth-width)>width*.15)finish();};
    try{
      if(!motion()){gift.open=true;return;}
      gift.classList.add('opening');
      present.inert=true;
      gift.open=true;
      const from=flight.getBoundingClientRect(),to=destination();
      if(!from.width||!to.width)return;
      const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2;
      const duration=2050;
      const play=(target,frames,ms=duration,delay=0,easing='linear')=>{
        const node=typeof target==='string'?gift.querySelector(target):target;
        const a=node.animate(frames,{duration:ms,delay,easing,fill:'both'});
        jobs.push(a);return a;
      };
      const fade=[{opacity:1},{opacity:0}];
      play('.address',fade,240);play('.hint',fade,190);
      play('.turn',[
        {transform:'rotateY(0) rotateZ(0) scale(1)',offset:0,easing:'ease-out'},
        {transform:'rotateY(13deg) rotateZ(-3deg) scale(.94)',offset:.12,easing:'cubic-bezier(.55,0,.9,.45)'},
        {transform:'rotateY(-90deg) rotateZ(2deg) scale(1.12)',offset:.32,easing:'cubic-bezier(.06,.6,.31,1)'},
        {transform:'rotateY(-188deg) rotateZ(1deg) scale(1.08)',offset:.54,easing:'ease-out'},
        {transform:'rotateY(-180deg) rotateZ(0) scale(1)',offset:.68},
        {transform:'rotateY(-180deg) rotateZ(0) scale(1)',offset:1}
      ]);
      play('.rays',[{opacity:0,transform:'scale(.35) rotate(-19deg)'},{opacity:.87,offset:.28},{opacity:0,transform:'scale(1.2) rotate(8deg)'}],1150,360);
      play('.aura',[{opacity:0,transform:'scale(.56)'},{opacity:1,offset:.24},{opacity:0,transform:'scale(1.3)'}],1190,320);
      play('.trace',[{opacity:0},{opacity:.82,offset:.48},{opacity:0}],430,430);
      play('.sky',fade,650,1400);
      play(flight,[{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale('+to.width/from.width+','+to.height/from.height+')'}],655,1280,'cubic-bezier(.33,0,.13,1)');
      play(flight,fade,155,1895);
      play(present,[{opacity:0},{opacity:1}],350,1700,'ease-in-out');
      play('.letter',[{transform:'translateY(22px)',opacity:0},{transform:'none',opacity:1}],445,1605,'ease-out');
      clear=scatter(from,duration);
      preference.addEventListener?.('change',finish,{once:true});
      window.addEventListener('resize',onResize);
      await Promise.all(jobs.map(j=>j.finished));
    } catch {
      // A cancelled animation must never block access to the letter.
      gift.open=true;
    } finally {
      window.removeEventListener('resize',onResize);
      preference.removeEventListener?.('change',finish);
      clear();jobs.forEach(j=>j.cancel());
      gift.classList.remove('opening');present.inert=false;busy=false;
      present.focus({preventScroll:true});
    }
  }
  summary.addEventListener('click',e=>{e.preventDefault();reveal();});
  document.getElementById('replay').addEventListener('click',()=>{
    if(busy)return;
    gift.open=false;window.scrollTo(0,0);summary.focus({preventScroll:true});
    reveal();
  });
  document.body.classList.add('ready');
})();
(function shareAward(){
  const byId=id=>document.getElementById(id);
  const share=byId('share'), sheet=byId('sheet'), native=byId('native'), copy=byId('copy');
  const status=byId('feedback');
  let award,download,payload,pending=false,version=0;
  share.addEventListener('click',()=>{
    if(sheet.open)return;
    version++;status.textContent='';
    award ||= pngBlob(share.dataset.award);
    download ||= URL.createObjectURL(award);
    byId('sharePreview').src=share.dataset.award;
    byId('exportAward').href=download;
    payload=null;
    try{
      if(typeof navigator.share==='function' && typeof navigator.canShare==='function'){
        const data={files:[new File([award],share.dataset.file,{type:'image/png'})]};
        if(navigator.canShare(data))payload=data;
      }
    }catch{ /* The image is still available for saving or copying. */ }
    native.hidden=!payload;
    copy.hidden=true;
    try{
      copy.hidden=!(typeof ClipboardItem!=='undefined' && typeof navigator.clipboard?.write==='function'
        && (typeof ClipboardItem.supports!=='function'||ClipboardItem.supports('image/png')));
    }catch{ /* Some browsers restrict Clipboard API access. */ }
    sheet.showModal();
  });
  byId('dismiss').addEventListener('click',()=>sheet.close());
  sheet.addEventListener('close',()=>{version++;status.textContent='';share.focus({preventScroll:true});});
  sheet.addEventListener('click',event=>{if(event.target===sheet)sheet.close();});
  function lock(state){
    pending=state;
    native.disabled=copy.disabled=state;
  }
  native.addEventListener('click',async()=>{
    if(!payload||pending)return;
    const active=version;
    status.textContent='';lock(true);
    try{
      await navigator.share(payload);
      if(active===version)sheet.close();
    }catch(e){
      if(active===version&&e.name!=='AbortError')status.textContent='Не удалось открыть меню устройства. AIPX_2ec52f38_0202.';
    }finally{lock(false);}
  });
  copy.addEventListener('click',async()=>{
    if(copy.hidden||pending)return;
    const active=version;
    status.textContent='';lock(true);
    try{
      await navigator.clipboard.write([new ClipboardItem({'image/png':award})]);
      if(active===version)status.textContent='Ачивка скопирована.';
    }catch{
      if(active===version)status.textContent='Не удалось скопировать. AIPX_2ec52f38_0202.';
    }finally{lock(false);}
  });
})();