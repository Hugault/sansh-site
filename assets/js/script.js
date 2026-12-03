/* Compatibilite des anciennes adresses SANSH */
(function(){
  if(location.pathname !== "/") return;
  var redirects = {
    "#accueil": "/",
    "#propositions": "/prestations/",
    "#ecrivain-public": "/ecrivain-public/",
    "#numerique": "/aide-administrative-numerique/",
    "#ateliers": "/ateliers-ecriture/",
    "#contact": "/contact/"
  };
  var target = redirects[location.hash];
  if(typeof target === "string"){
    location.replace(target + location.search);
  }
})();

(function(){
  var ids=["accueil","propositions","ecrivain-public","numerique","ateliers","contact"];
  function show(){
   var views=document.querySelectorAll("main .view");
var standalone=views.length===1;
var h=standalone ? views[0].id : (location.hash||"").replace("#","");
if(!standalone && ids.indexOf(h)<0)h="accueil";
    ids.forEach(function(id){
      var el=document.getElementById(id);
      if(el)el.classList.toggle("on",id===h);
    });
    var links=document.querySelectorAll("nav a");
    for(var i=0;i<links.length;i++){
     if(standalone ? links[i].getAttribute("href")===location.pathname : links[i].getAttribute("href")==="#"+h)links[i].setAttribute("aria-current","page");
      else links[i].removeAttribute("aria-current");
    }
    window.scrollTo(0,0);
    snap();
    window.dispatchEvent(new CustomEvent("sansh:page-shown",{detail:{page:h}}));
  }
  function snap(){
    var u=parseFloat(getComputedStyle(document.body).lineHeight);
    if(!u)return;
    var els=document.querySelectorAll(".view.on .stage,.view.on .poles,.view.on .two,.view.on .card");
    for(var i=0;i<els.length;i++){
      var e=els[i];
      e.style.marginBottom="0px";
      var h=e.getBoundingClientRect().height;
      e.style.marginBottom=(Math.ceil(h/u-0.01)*u-h+u)+"px";
    }
  }
  document.querySelectorAll(".menu nav a").forEach(function(a){
    a.addEventListener("click",function(){document.querySelector(".menu").open=false;});
  });
  window.addEventListener("hashchange",show);
  window.addEventListener("resize",snap);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(snap);
  show();


  /* Easter egg : trois clics sur le fond du bandeau libèrent les bonhommes. */
  (function(){
    var header=document.querySelector('header.site');
    var wall=document.getElementById('sansh-secret-wall');
    if(!header||!wall)return;
    var cracks=document.createElementNS('http://www.w3.org/2000/svg','svg');
    cracks.id='sansh-page-cracks';
    cracks.setAttribute('viewBox','0 0 1000 1000');
    cracks.setAttribute('preserveAspectRatio','none');
    cracks.setAttribute('aria-hidden','true');
    cracks.innerHTML='<path d="M500 0 L485 60 L516 112 L471 172 L497 233 L454 304 L492 369 L444 442 L483 514 L437 592 L474 662 L420 735 L457 806 L409 876 L443 1000"/>'+
      '<path class="branch" d="M471 172 L391 195 L348 263 L257 291 L211 358 L113 381 L35 448 M454 304 L563 288 L629 344 L713 326 L786 399 L891 425 L1000 409 M444 442 L353 477 L302 547 L211 559 L157 643 L48 672 M437 592 L544 621 L611 701 L703 689 L777 769 L877 786 L990 850 M420 735 L337 777 L294 858 L208 881 L153 970"/>';
    document.body.appendChild(cracks);
    var hits=0,locked=false;
    function escapees(){
      if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      var button=document.getElementById('voir-propositions');
      if(!button)return;
      var colors=['#190C43','#FF6200','#A0B4D0'];
      var count=20,items=[],start=performance.now();
      var r=header.getBoundingClientRect();
      var cx=Math.min(innerWidth-40,Math.max(40,r.left+r.width*.5));
      var cy=Math.min(innerHeight-65,Math.max(45,r.bottom-22));
      var climber=button.querySelector('.sansh-climber');
      for(var i=0;i<count;i++){
        var el=document.createElement('div');
        el.className='sansh-escapee sansh-helper';
        el.setAttribute('aria-hidden','true');
        el.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 72" width="34" height="47" style="display:block;overflow:visible;color:'+colors[i%3]+'"><g class="runner-bob" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M24 8 C18 8 15 13 16 19 C17 25 22 28 27 26 C33 24 35 19 33 14 C31 9 28 8 24 8 Z"/><path d="M25 27 Q24 35 26 47"/><path class="runner-arm-left" d="M25 32 Q17 36 11 29"/><path class="runner-arm-right" d="M25 32 Q34 29 39 37"/><path class="runner-leg-left" d="M26 47 Q19 54 12 59"/><path class="runner-leg-right" d="M26 47 Q33 54 41 59"/></g></svg>';
        document.body.appendChild(el);
        items.push({el:el,delay:Math.random()*1.7,lane:i%5,row:Math.floor(i/5),wiggle:Math.random()*6.28,speed:.72+Math.random()*.4});
      }
      var lifted=false;
      function frame(now){
        var t=(now-start)/1000,active=false;
        var target=button.getBoundingClientRect();
        var tx=target.left-8;
        var ty=target.top+22;
        items.forEach(function(o){
          var q=t-o.delay;
          if(q<0){o.el.style.visibility='hidden';active=true;return;}
          if(q>8.5){o.el.remove();return;}
          active=true;o.el.style.visibility='visible';
          // Les coureurs convergent vers le grimpeur, puis forment une équipe sous le bouton.
          var travel=Math.min(1,q/(2.3/o.speed));
          var ease=1-Math.pow(1-travel,2);
          var endX=tx-48+o.lane*20;
          var endY=ty+24+o.row*19;
          var x=cx+(endX-cx)*ease;
          var y=cy+(endY-cy)*ease+Math.sin(q*20+o.wiggle)*(travel<1?3:1);
          var direction=endX>=cx?1:-1;
          o.el.style.transform='translate3d('+(x-17)+'px,'+(y-35)+'px,0) scaleX('+direction+')';
          o.el.style.opacity=String(Math.min(1,q*6,Math.max(0,(8.5-q)*2)));
        });
        if(!lifted&&t>4.2&&climber){
          lifted=true;
          climber.classList.add('sansh-climber-rescued');
          setTimeout(function(){climber.classList.remove('sansh-climber-rescued');},8300);
        }
        if(active)requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
    function breakWall(){
      locked=true;wall.classList.add('broken');wall.classList.remove('cracked');cracks.classList.add('visible','level-two');
      var r=header.getBoundingClientRect();
      for(var i=0;i<9;i++){
        var piece=document.createElement('span');
        piece.className='sansh-wall-piece';
        piece.style.left=(42+Math.random()*16)+'%';
        piece.style.top=(Math.random()*65)+'%';
        piece.style.width=(18+Math.random()*34)+'px';
        piece.style.height=(14+Math.random()*22)+'px';
        wall.appendChild(piece);
        piece.animate([
          {transform:'translate(0,0) rotate(0deg)',opacity:1},
          {transform:'translate('+((Math.random()-.5)*240)+'px,'+(110+Math.random()*190)+'px) rotate('+((Math.random()-.5)*260)+'deg)',opacity:0}
        ],{duration:1000+Math.random()*600,easing:'ease-in',fill:'forwards'}).onfinish=function(e){e.target.effect.target.remove();};
      }
      escapees();
      setTimeout(function(){wall.classList.remove('broken');cracks.classList.remove('visible','level-two');hits=0;locked=false;},7000);
    }
    header.addEventListener('click',function(e){
      if(locked||e.target.closest('a,button,summary,details,nav'))return;
      hits++;
      if(hits<3){cracks.classList.add('visible');if(hits===2)cracks.classList.add('level-two');wall.classList.add('cracked');document.getElementById('sansh-secret-crack').style.transform='translateX(-50%) scale('+(0.65+hits*.25)+')';}
      else breakWall();
    });
  })();

  /* Course libre dans la page : le coureur ne suit pas le défilement. */
  (function(){
    var runner=document.getElementById('sansh-runner');
    if(!runner||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var x=Math.min(window.innerWidth*.16,150),y=Math.min(window.innerHeight*.6,380);
    var vx=1.65,vy=-.88,last=0;
    var flip=runner.querySelector('.runner-flip');
    // La navigation SANSH utilise un affichage interne : réinitialiser après chaque affichage.
    function resetRunner(){
      // Coordonnées de document : chercher une position visible et libre
      // après que la nouvelle page a été affichée.
      var rects=obstacles();
      var top=window.scrollY+95;
      var bottom=window.scrollY+window.innerHeight-85;
      var preferredX=Math.min(window.innerWidth*.16,150);
      var preferredY=Math.max(top,Math.min(bottom,window.scrollY+window.innerHeight*.55));
      var candidates=[[preferredX,preferredY]];
      for(var yy=top;yy<=bottom;yy+=32){
        for(var xx=20;xx<=window.innerWidth-75;xx+=32)candidates.push([xx,yy]);
      }
      for(var i=0;i<candidates.length;i++){
        if(!hits(candidates[i][0],candidates[i][1],rects)){
          x=candidates[i][0];y=candidates[i][1];break;
        }
      }
      vx=1.65;vy=-.88;last=0;
      runner.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
      runner.style.visibility='visible';
    }
    window.addEventListener('sansh:page-shown',function(e){
      requestAnimationFrame(resetRunner);
    });
    window.addEventListener('hashchange',function(){
      requestAnimationFrame(resetRunner);
    });
    // Le coureur rebondit avant de toucher le logo, les bandeaux et le pied de page.
    function obstacles(){
      return Array.from(document.querySelectorAll('header.site, footer.site, .top, .bot'))
        .filter(function(el){return el.getClientRects().length && getComputedStyle(el).visibility!=='hidden'})
        .map(function(el){var r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top+window.scrollY,bottom:r.bottom+window.scrollY}});
    }
    function hits(px,py,rects){
      var pad=7,left=px+pad,right=px+52-pad,top=py+pad,bottom=py+72-pad;
      return rects.some(function(r){return left<r.right+3 && right>r.left-3 && top<r.bottom+3 && bottom>r.top-3});
    }
    function frame(t){
      if(!last)last=t;
      var dt=Math.min((t-last)/16.67,2);last=t;
      var maxX=Math.max(0,document.documentElement.clientWidth-54),maxY=Math.max(0,window.scrollY+window.innerHeight-74);
      var rects=obstacles();
      var nx=Math.max(0,Math.min(maxX,x+vx*dt));
      var ny=Math.max(0,Math.min(maxY,y+vy*dt));
      if(nx===0||nx===maxX||hits(nx,y,rects)){vx=-vx;nx=x}
      if(ny===0||ny===maxY||hits(x,ny,rects)){vy=-vy;ny=y}
      if(!hits(nx,ny,rects)){x=nx;y=ny}
      else {vx=-vx;vy=-vy}
      runner.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
      flip.style.transform=vx<0?'scaleX(-1)':'scaleX(1)';
      requestAnimationFrame(frame);
    }
    resetRunner();
    requestAnimationFrame(frame);
  })();
})();
/* SANSH — révolution discrète du slogan, indépendante des autres animations. */
(()=>{
 const p=document.querySelector('#accueil .intro p.hand');
 if(!p)return;
 const first='écrire pour vous, écrire avec vous';
 const second='Les lettres préparent une révolution.';
 const original=p.innerHTML;
 p.classList.add('letter-revolution');
 p.setAttribute('role','button');p.setAttribute('tabindex','0');
 p.setAttribute('aria-label','Écrire pour vous, écrire avec vous. Cliquer pour découvrir un message caché.');
 const measure=document.createElement('span');measure.className='lr-measure';
 measure.style.cssText='display:block;position:relative;width:100%;text-align:center;white-space:normal';
 const layer=document.createElement('span');layer.className='lr-layer';layer.setAttribute('aria-hidden','true');
 p.replaceChildren(measure,layer);
 let current=first,busy=false,token=0;
 const normalize=c=>c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 function layout(str){
   measure.replaceChildren();
   if(str===first){measure.innerHTML=original;}else{measure.textContent=str;}
   const parent=p.getBoundingClientRect(),items=[];
   const walker=document.createTreeWalker(measure,NodeFilter.SHOW_TEXT);
   while(walker.nextNode()){
     const node=walker.currentNode;
     for(let i=0;i<node.length;i++){
       const range=document.createRange();range.setStart(node,i);range.setEnd(node,i+1);
       const r=range.getBoundingClientRect();
       const c=node.textContent[i];
       const elevated=node.parentElement?.classList.contains('vir');
       items.push({c,key:normalize(c),x:r.left-parent.left,y:r.top-parent.top,w:r.width,elevated});
     }
   }
   return items;
 }
 function glyph(t){
   const e=document.createElement('span');e.className='lr-glyph';e.textContent=t.c;
   e.style.left=t.x+'px';e.style.top=t.y+'px';
   // La virgule conserve sa position surélevée dans le slogan initial.
   if(t.elevated)e.style.top=(t.y)+'px';
   return e;
 }
 function draw(str){layer.replaceChildren(...layout(str).map(glyph));measure.style.visibility='hidden';p.setAttribute('aria-label',str+' — cliquer pour changer la phrase');}
 function change(){
   if(busy)return;
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){current=current===first?second:first;draw(current);return;}
   busy=true;const id=++token,next=current===first?second:first;
   const from=layout(current),to=layout(next),nodes=[...layer.children],used=new Set();
   const match=from.map(f=>{
     const candidates=to.map((t,j)=>({...t,j})).filter(t=>!used.has(t.j)&&t.key===f.key);
     candidates.sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y));
     if(!candidates.length)return -1;
     used.add(candidates[0].j);return candidates[0].j;
   });
   const newcomers=[];
   to.forEach((t,j)=>{if(used.has(j))return;const e=glyph(t);e.style.opacity='0';e.style.transform='translateY(14px) scale(.65)';layer.appendChild(e);newcomers.push(e)});
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(token!==id)return;
     nodes.forEach((e,i)=>{
       const f=from[i],j=match[i];e.style.transitionDelay=(i%9)*45+'ms';
       if(j>=0){const t=to[j];e.style.transform=`translate(${t.x-f.x}px,${t.y-f.y}px)`;
         if(f.c!==t.c)setTimeout(()=>{if(token===id)e.textContent=t.c},1100);
       }else{e.style.opacity='0';e.style.transform=`translate(${Math.sin(i*4)*32}px,${-20-Math.abs(Math.cos(i))*24}px) rotate(${Math.sin(i)*35}deg) scale(.5)`;}
     });
     newcomers.forEach((e,i)=>{e.style.transitionDelay=(i%8)*85+550+'ms';e.style.opacity='1';e.style.transform='translateY(0) scale(1)';});
   }));
   setTimeout(()=>{if(token!==id)return;current=next;draw(current);busy=false},3100);
 }
 p.addEventListener('click',change);
 p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();change()}});
 window.addEventListener('resize',()=>{if(!busy)draw(current)});
 document.fonts.ready.then(()=>{if(!busy)draw(current)});
 draw(first);
})();
(function(){
 const form=document.getElementById('sansh-contact-form');
 if(!form)return;
 const status=document.getElementById('sansh-form-status'),button=form.querySelector('button[type="submit"]');
 form.addEventListener('submit',async function(event){
  event.preventDefault();form.classList.remove('sent');
  if(!form.reportValidity())return;
  if(form.elements._gotcha.value)return;
  const endpoint=form.dataset.formspreeEndpoint.trim();
  if(!/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(endpoint)){
   status.textContent='Le formulaire est prêt, mais son service d’envoi doit encore être connecté.';return;
  }
  button.disabled=true;status.textContent='Envoi en cours…';
  try{
   const response=await fetch(endpoint,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});
   if(!response.ok)throw new Error('Envoi refusé');
   form.reset();status.textContent='Message envoyé ! Merci, à très vite.';
   void form.offsetWidth;form.classList.add('sent');
   // La mesure n'interfère jamais avec la confirmation d'envoi.
   // Aucun nom, e-mail ou contenu de message n'est transmis à Analytics.
   try{
    if(typeof window.gtag==='function' && window['ga-disable-G-0MS8RBF3ER']!==true){
     window.gtag('event','generate_lead',{method:'contact_form'});
    }
   }catch(_ignored){/* La collecte des statistiques reste facultative. */}
  }catch(e){status.textContent='Le message n’a pas pu être envoyé. Réessaie ou utilise l’adresse e-mail ci-dessous.'}
  finally{button.disabled=false}
 });
})();
/* Planeur SANSH : dérive lente, courbes continues, sans déplacements brusques. */
(function(){
  const plane=document.getElementById('sansh-paper-plane');
  const contact=document.getElementById('contact');
  if(!plane||!contact||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const pw=48,ph=44,margin=18,speed=23;
  let x=0,y=0,heading=-0.45,turn=0,turnGoal=0,nextChange=0,last=0,ready=false;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  function limits(){
    // Coordonnées du document : le vol est indépendant du défilement.
    const pageHeight=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight);
    const pageWidth=Math.max(document.documentElement.scrollWidth,document.body.scrollWidth);
    let top=margin,bottom=pageHeight-ph-margin;
    const header=document.querySelector('header.site');
    const footer=document.querySelector('footer.site');
    if(header){const r=header.getBoundingClientRect();top=Math.max(top,r.bottom+window.scrollY+margin);}
    if(footer){const r=footer.getBoundingClientRect();bottom=Math.min(bottom,r.top+window.scrollY-ph-margin);}
    return {left:margin,right:Math.max(margin,pageWidth-pw-margin),top,bottom:Math.max(top,bottom)};
  }
  function animate(now){
    const dt=Math.min(last?(now-last)/1000:0,.05);last=now;
    if(contact.classList.contains('on')){
      const l=limits();
      if(!ready){x=(l.left+l.right)/2;y=(l.top+l.bottom)/2;ready=true;nextChange=now+3000;}
      x=clamp(x,l.left,l.right);y=clamp(y,l.top,l.bottom);
      if(now>nextChange){turnGoal=(Math.random()-.5)*.32;nextChange=now+3500+Math.random()*4500;}
      // Le planeur conserve son élan : seuls de légers virages modifient sa trajectoire.
      turn+=(turnGoal-turn)*Math.min(1,dt*.45);
      heading+=turn*dt;
      const look=65;
      const aheadX=x+Math.cos(heading)*look,aheadY=y+Math.sin(heading)*look;
      if(aheadX<l.left||aheadX>l.right||aheadY<l.top||aheadY>l.bottom){
        const toward=Math.atan2((l.top+l.bottom)/2-y,(l.left+l.right)/2-x);
        const diff=Math.atan2(Math.sin(toward-heading),Math.cos(toward-heading));
        heading+=clamp(diff,-1,1)*dt*.85;
      }
      x=clamp(x+Math.cos(heading)*speed*dt,l.left,l.right);
      y=clamp(y+Math.sin(heading)*speed*dt,l.top,l.bottom);
      const degrees=heading*180/Math.PI+25;
      plane.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) rotate('+degrees.toFixed(1)+'deg)';
    }else{ready=false;}
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();


/* SANSH — charge le consentement avant toute mesure d'audience */
(function () {
  var style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = "/assets/css/analytics-consent.css?v=1";
  function loadConsent() {
    var script = document.createElement("script");
    script.src = "/assets/js/analytics-consent.js?v=1";
    document.head.appendChild(script);
  }
  style.addEventListener("load", loadConsent, { once: true });
  style.addEventListener("error", loadConsent, { once: true });
  document.head.appendChild(style);
})();


/* SANSH — Suivi des clics vers le contact, uniquement après consentement. */
(function(){
  document.addEventListener('click',function(event){
    var target=event.target;
    if(!(target instanceof Element))return;
    var link=target.closest('a[href]');
    if(!link||typeof window.gtag!=='function'||window['ga-disable-G-0MS8RBF3ER']===true)return;
    var href=link.getAttribute('href')||'';
    try{
      if(href==='/contact/' && window.location.pathname!=='/contact/'){
        window.gtag('event','contact_page_click',{source_page:window.location.pathname});
      }else if(href.toLowerCase()==='mailto:contact@sansh.fr'){
        window.gtag('event','contact_email_click',{source_page:window.location.pathname});
      }
    }catch(_ignored){/* Le suivi ne bloque jamais les liens. */}
  });
})();
