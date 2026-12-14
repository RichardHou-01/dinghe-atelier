/* Dinghe Jewelry | Trade edition. Static and self-contained. */
(() => {
  'use strict';
  const $ = (s, scope = document) => scope.querySelector(s);
  const $$ = (s, scope = document) => Array.from(scope.querySelectorAll(s));
  const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
  const byId = new Map(CATALOG.map(p => [p.id, p]));
  const photo = (p, n = 0) => `assets/products/${p.id}-${p.photos[n]}.webp`;
  const thumb = p => `assets/thumbs/${p.id}-${p.photos[0]}.webp`;
  // Use a matching photograph where the source provides more than one finish.
  // Indices refer to the ordered gallery, not the filename.
  const finishes={
    'bubble-king-22':{Gold:0,Silver:2,Rose:2},
    'lionhead-xl':{Silver:0,Gold:1,Rose:2},
    'core-cuban-14':{Silver:0,Gold:0,Rose:1},
    'diamond-cut-12':{Gold:0,Silver:1,Rose:1},
    'dragon':{Gold:0,Silver:2},
    'moissanite-icon':{Gold:2,Silver:0},
    'portrait':{Gold:1,Silver:0},
    'jet-set':{Gold:0,Silver:1},
    't-square-20':{Gold:0,Silver:0,Rose:0}
  };
  function chosenPhoto(p,finish){
    if(p.id==='tennis-chain-4') return 'assets/tennis/dark-'+(finish==='Gold'?'3':'2')+'.webp';
    const index=finishes[p.id]?.[finish];
    return index ? photo(p,index) : thumb(p);
  }
  const colors = {Silver:'Silver',Gold:'Gold',Rose:'Rose gold'};
  const categories = {chains:'Cuban Links',tennis:'Tennis',pendants:'Pendants'};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = $('#panel'), content = $('.panel-body');
  const isOpen = () => panel.open;
  let toast;
  function announce(text) {
    const el = $('#notice');
    clearTimeout(toast);
    el.textContent = text;
    el.classList.add('visible');
    toast = setTimeout(() => el.classList.remove('visible'), 2400);
  }
  function readList(key) {
    try {
      const value = JSON.parse(localStorage.getItem('dinghe.trade.' + key));
      if (Array.isArray(value)) return value;
    } catch { /* Storage can be disabled by the buyer. */ }
    return [];
  }
  function persist(key, list) {
    try { localStorage.setItem('dinghe.trade.' + key, JSON.stringify(list)); } catch {}
  }
  const saved = new Set(readList('favorites').filter(id => byId.has(id)));
  const items = readList('quote').filter(row => {
    const p = byId.get(row?.id);
    return p && p.sizes.includes(row.size) && p.colors.includes(row.color) &&
      Number.isInteger(row.qty) && row.qty >= 1 && row.qty <= 999999;
  });
  const draft = {type:'Wholesale pricing',company:'',country:'',buyerName:'',email:'',notes:''};
  function sync() {
    $$('.saved-badge').forEach(el => {el.hidden = saved.size === 0});
    $$('.saved-button').forEach(el => el.setAttribute('aria-label', `Saved styles (${saved.size})`));
    $$('[data-save]').forEach(el => {
      const id = el.dataset.save, active = saved.has(id);
      el.setAttribute('aria-pressed', String(active));
      el.setAttribute('aria-label', (active ? 'Unsave ' : 'Save ') + byId.get(id).name);
    });
    $$('[data-count]').forEach(el => el.textContent = items.length ? ' (' + items.length + ')' : '');
    persist('favorites', [...saved]); persist('quote',items);
  }

  const head = $('#header'), nav = $('.nav-toggle'), stage = $('.stage');
  function menu(open) {
    $('#categories').hidden = !open;
    head.classList.toggle('expanded',open);
    nav.setAttribute('aria-expanded',String(open));
  }
  nav.onclick = () => menu($('#categories').hidden);
  head.addEventListener('focusout', e => { if (!head.contains(e.relatedTarget)) menu(false) });
  addEventListener('resize',() => { if(innerWidth <= 990) menu(false) });
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && !$('#categories').hidden) {menu(false);nav.focus()}
  });
  $('#year').textContent = new Date().getFullYear();
  function swipe(node,action) {
    let origin=null;
    node.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true});
    node.addEventListener('touchend',e=>{
      if(!origin || e.touches.length) return;
      const dx=e.changedTouches[0].clientX-origin.clientX, dy=e.changedTouches[0].clientY-origin.clientY;
      origin=null;
      if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.7) action(dx<0?1:-1);
    },{passive:true});
  }
  const saveBtn = (p,extra='') => `<button type="button" class="ic ${extra}" data-save="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="${saved.has(p.id)?'Unsave':'Save'} ${p.name}">${icon('save')}</button>`;

  const wechat = DINGHE.wechat;
  $$('[data-1688]').forEach(a=>{a.hidden=true;a.removeAttribute('href')});
  $$('[data-id]:not(#product)').forEach(e => {e.textContent=wechat;e.parentElement.setAttribute('aria-label','Copy WeChat ID '+wechat)});
  if (DINGHE.store1688) {
    try {
      const u = new URL(DINGHE.store1688);
      if (u.protocol === 'https:' && (u.hostname==='1688.com'||u.hostname.endsWith('.1688.com')) && !u.username && !u.password)
        $$('[data-1688]').forEach(a=>{a.href=u.href;a.hidden=false});
    } catch { /* No destination is preferable to an unrelated store. */ }
  }
  // One source per display. Keep a still visible while the browser buffers or blocks autoplay.
  const mobile=matchMedia('(max-width: 700px) and (orientation: portrait)');
  const tall=matchMedia('(max-aspect-ratio: 2/5)');
  const narrow=matchMedia('(max-width: 760px)');
  const clips=new Map();
  const hero=$('#hero'),seq=$('.sequence'),study=$('#story-video'),gem=$('#cut');
  const preference=$('#motion-preference');
  let override=null;
  try { override=localStorage.getItem('dinghe.motion') } catch {}
  const minimize=()=>override ? override==='still' : reduced.matches ||
    !!navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType||'');
  let sceneVisible=false,lastWanted=0;
  const asset=name=>'assets/films/'+name+'?v=7';
  function fileFor(v){
    if(v===gem && narrow.matches && v.dataset.mobile)return v.dataset.mobile;
    if(v.id==='reel-campaign'&&narrow.matches)return v.dataset.mobile;
    if(mobile.matches&&v.dataset.mobile)return tall.matches?v.dataset.mobile:v.dataset.compact||v.dataset.mobile;
    return v.dataset.src;
  }
  function source(v){
    const file=fileFor(v);
    if(v.getAttribute('src')===file && !v.error)return;
    v.classList.remove('ready');
    if(v.id==='motion')v.poster=asset(mobile.matches?'motion-square.webp':'motion.webp');
    v.src=file;
    v.load();
  }
  function visible(v,s){
    return s.visible && !v.closest('[hidden]') && !document.hidden && !isOpen();
  }
  function playback(){
    for(const [v,s] of clips){
      const run=visible(v,s)&&s.run&&!s.dragging;
      v.autoplay=run;
      if(!run){
        if(!v.paused)v.pause();
        continue;
      }
      if(s.blocked)continue;
      source(v);
      if(v.paused&&!s.pending){
        v.muted=true;
        s.pending=true;
        v.play().catch(err=>{
          if(err.name==='AbortError'||!s.run||!visible(v,s))return;
          s.blocked=true;
          v.classList.remove('ready');
        }).finally(()=>{s.pending=false});
      }
    }
    if(study && sceneVisible && !minimize() && !document.hidden && !isOpen()){
      source(study);
      scrollUpdate();
    }
  }
  function unlock(){
    let retry=false;
    clips.forEach((s,v)=>{
      if(visible(v,s)&&s.run&&v.paused&&!s.pending&&!s.dragging){
        s.blocked=false;retry=true;
      }
    });
    if(retry)playback();
  }
  for(const evt of ['WeixinJSBridgeReady','touchend','pointerup','keydown']){
    document.addEventListener(evt,unlock,{passive:true});
  }
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(clips.has(e.target)){
        const state=clips.get(e.target);
        const shown=e.isIntersecting&&e.intersectionRatio>=(e.target.closest('.screen') ? .25 : .05);
        if(shown&&!state.visible)state.blocked=false;
        state.visible=shown;
      }else if(e.target===study){
        sceneVisible=e.isIntersecting;
      }else if(e.isIntersecting){
        e.target.classList.remove('pending');observer.unobserve(e.target);
      }
    }
    playback();
  },{threshold:[0,.05,.25]});
  function registerClip(v){
    const r=v.getBoundingClientRect();
    const state={visible:r.height>0&&r.bottom>0&&r.top<innerHeight,run:!minimize(),blocked:false};
    clips.set(v,state);
    v.controls=false;v.playsInline=true;v.defaultMuted=true;v.muted=true;
    v.disablePictureInPicture=true;v.disableRemotePlayback=true;
    v.autoplay=false;
    v.onplay=()=>{if(!state.run||!visible(v,state))v.pause()};
    v.onplaying=()=>{v.classList.add('ready');state.blocked=false};
    v.onerror=()=>{v.classList.remove('ready');state.blocked=true};
    observer.observe(v);
  }
  function updateMotion(){
    const off=minimize();
    preference.textContent=off?'Enable motion':'Reduce motion';
    clips.forEach((s,v)=>{
      s.run=!off;s.blocked=false;
      if(off)v.classList.remove('ready');
    });
    seq?.classList.toggle('still',off);
    if(study&&off){study.classList.remove('ready');$('#chapter').textContent='A single stone.'}
    if(off)$$('.reveal.pending').forEach(e=>e.classList.remove('pending'));
    playback();
  }
  preference.onclick=()=>{
    override=minimize()?'motion':'still';
    try { localStorage.setItem('dinghe.motion',override) } catch {}
    updateMotion();
  };
  reduced.addEventListener('change',()=>{override=null;try{localStorage.removeItem('dinghe.motion')}catch{}updateMotion()});
  navigator.connection?.addEventListener?.('change',updateMotion);
  for(const m of [mobile,tall,narrow])m.addEventListener('change',()=>{
    clips.forEach((s,v)=>{
      if(v.id==='motion')v.poster=asset(mobile.matches?'motion-square.webp':'motion.webp');
      if(fileFor(v)!==v.getAttribute('src')){s.blocked=false;v.classList.remove('ready')}
    });
    playback();
  });
  if(hero){
    hero.ontimeupdate=()=>{
      const t=hero.currentTime;
      stage.classList.toggle('facet',!mobile.matches&&((t>2.47&&t<4.8)||(t>7.42&&t<9.45)));
    };
    hero.onemptied=()=>stage.classList.remove('facet');
  }
  if(gem){
    // Map one full drag to one turn. Coalesce requests while the decoder seeks.
    let drag=null, pendingTurn=null, keyboard=false;
    const phase=()=>pendingTurn ?? (gem.duration>0 ? gem.currentTime/gem.duration : 0);
    function flushTurn(){
      if(pendingTurn===null || !(gem.duration>0) || gem.seeking)return;
      const next=pendingTurn;
      pendingTurn=null;
      gem.currentTime=((next%1+1)%1)*gem.duration;
    }
    function turn(t){pendingTurn=t;flushTurn()}
    gem.addEventListener('loadedmetadata',flushTurn);
    gem.addEventListener('seeked',flushTurn);
    gem.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0 || drag)return;
      keyboard=false;
      clips.get(gem).dragging=true;
      gem.pause();source(gem);
      drag={id:e.pointerId,x:e.clientX,start:phase(),width:gem.clientWidth};
      gem.setPointerCapture(e.pointerId);
    };
    gem.onpointermove=e=>{
      if(drag?.id===e.pointerId)turn(drag.start+(e.clientX-drag.x)/drag.width);
    };
    gem.onpointerup=gem.onpointercancel=gem.onlostpointercapture=e=>{
      if(drag?.id!==e.pointerId)return;
      drag=null;clips.get(gem).dragging=false;playback();
    };
    gem.onkeydown=e=>{
      if(drag || !['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      keyboard=true;clips.get(gem).dragging=true;
      gem.pause();source(gem);
      turn(phase()+(e.key==='ArrowRight'?1:-1)/40);
    };
    gem.onblur=()=>{
      if(!keyboard)return;
      keyboard=false;clips.get(gem).dragging=false;playback();
    };
  }
  function scrollUpdate(){
    head.classList.toggle('stuck',scrollY>40);
    if(!seq||!sceneVisible||minimize()||isOpen()||document.hidden)return;
    const area=seq.getBoundingClientRect(),pin=$('.sequence-pin');
    const u=Math.min(1,Math.max(0,((parseFloat(getComputedStyle(pin).top)||head.offsetHeight)-area.top)/Math.max(1,area.height-pin.offsetHeight)));
    lastWanted=u*11.95;
    if(study.readyState&&!study.seeking&&Math.abs(study.currentTime-lastWanted)>.032)study.currentTime=lastWanted;
  }
  if(study){
    observer.observe(study);
    study.onloadedmetadata=()=>{if(!minimize())study.currentTime=lastWanted};
    study.onloadeddata=study.onseeked=()=>{
      if(minimize())return;
      study.classList.add('ready');
      if(!study.seeking&&Math.abs(study.currentTime-lastWanted)>.045)study.currentTime=lastWanted;
      $('#chapter').textContent=['A single stone.','Set in a row.','Four prongs.'][Math.min(2,Math.floor(study.currentTime/4))];
    };
    study.onerror=()=>{seq.classList.add('still');study.classList.remove('ready')};
  }
  $$('video[data-src]:not(#story-video)').forEach(registerClip);
  $$('.reveal').forEach(e=>{if(!minimize())e.classList.add('pending');observer.observe(e)});
  updateMotion();
  let raf=0;
  addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;scrollUpdate()})},{passive:true});
  scrollUpdate();
  document.addEventListener('visibilitychange',playback);
  window.addEventListener('pageshow',()=>{playback();unlock()});
  window.addEventListener('online',unlock);

  const grid=$('#grid');
  function renderGrid(cat='all'){
    if(!grid)return;
    if(!Object.hasOwn(categories,cat))cat='all';
    let n=0;
    $$('.card',grid).forEach(card=>{
      const match=cat==='all'||cat===card.dataset.cat;
      if(match)n++;
      card.hidden=!match||(grid.dataset.front==='1' && n>6);
    });
    $('#count').textContent=n+' styles';
    $('#more').hidden=grid.dataset.front!=='1'||n<=6;
    $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===cat)));
  }
  const previewModel = p => 'assets/on-model/thumbs/'+p.id+'.webp';
  function styleLink(p,finish,size,model=false){
    const target=new URL('style-'+p.id+'.html',location.href);
    if(p.colors.includes(finish))target.searchParams.set('finish',finish);
    if(p.sizes.includes(size))target.searchParams.set('size',size);
    if(model)target.searchParams.set('view','model');
    return target.href;
  }
  const modelQuery = () => new URLSearchParams(location.search).get('view')==='model';
  let showModels = modelQuery();
  function relatedMode(models){
    showModels=models;
    const related=$('.more-grid');
    if(!related)return;
    setCards(related,models);
    $$('.crumb a').forEach(link=>{
      const u=new URL(link.href);
      if(models)u.searchParams.set('view','model');else u.searchParams.delete('view');
      link.href=u.href;
    });
  }
  function gridMode(models){
    if(!grid)return;
    showModels=models;
    setCards(grid,models);
    $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='model')===models)));
    $('#more').href='collections.html'+(models?'?view=model':'');
  }
  function setCards(container,models){
    container.classList.toggle('model-view',models);
    $$('[data-hover]',container).forEach(a=>{
      const p=byId.get(a.dataset.hover), img=$('[data-still]',a);
      const path=models?previewModel(p):img.dataset.still;
      if(img.getAttribute('src')!==path)img.src=path;
      img.alt=models?p.name+' on model, AI styling reference':p.name+', '+p.spec;
      $$('.card a[href^="style-"]',a.parentNode).forEach(link=>{
        link.href='style-'+p.id+'.html'+(models?'?view=model':'');
      });
      a.setAttribute('aria-label','View '+p.name+(models?' on model':''));
    });
  }
  $$('[data-mode]').forEach(btn=>btn.onclick=()=>{
    gridMode(btn.dataset.mode==='model');
    const u=new URL(location.href);
    if(showModels)u.searchParams.set('view','model');else u.searchParams.delete('view');
    if(location.protocol!=='file:')history.replaceState(null,'',u.href);
  });
  function allPhotos(p,finish){
    const gold=finish==='Gold';
    const hero=p.id==='tennis-chain-4';
    const shown=hero?finish:p.modelFinish;
    const model=[hero && gold?'assets/editorial/night.webp':p.model,'On model · '+shown+' · AI styling','model'];
    if(hero){
      const n=Number(gold);
      return [
        ['assets/tennis/dark-'+(2+n)+'.webp','3D view · '+colors[finish]+' finish'],
        model,
        ['assets/tennis/white-'+n+'.webp','3D view · Full length'],
        [photo(p),'Catalog photograph'],
        ['assets/tennis/macro.webp','3D view · Four prongs']
      ];
    }
    // Keep the correct catalog image first even as the model is inserted into the strip.
    const shots=p.id==='tennis-classic'?[[photo(p),'Catalog · Finish comparison']]:
      p.photos.map((_,i)=>[photo(p,i),'Catalog photograph '+(i+1)]);
    const index=finishes[p.id]?.[finish]||0;
    const [first]=shots.splice(index,1);
    if(p.id==='lionhead-xl')shots.push(['assets/editorial/lion.webp','On model · Detail · AI styling','detail']);
    return [first,model,...shots];
  }
  $$('[data-hover]').forEach(a=>a.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='mouse'||$('.alt',a)||minimize()||a.closest('.model-view'))return;
    const p=byId.get(a.dataset.hover), image=new Image();
    image.className='alt';image.alt='';
    image.onload=()=>image.classList.add('show');
    image.src=previewModel(p);
    a.append(image);
  }));

  let screen='',backTo='',searchTerm='',returnFocus=null;
  function openView(name,markup) {
    menu(false);
    if(!panel.open) returnFocus=document.activeElement;
    panel.className=name;
    screen=name;
    content.innerHTML=markup;
    if(!panel.open) panel.showModal();
    panel.scrollTop=0;
    const heading=$('#panel-title');
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
    playback();
  }
  function closeAll(){
    if(panel.open)panel.close();
  }
  function closeOrBack() {
    if(screen==='product' && backTo) openDrawer(backTo); else closeAll();
  }
  function resume(){
    if(!isOpen()){playback()}
  }
  panel.onclose=()=>{
    screen='';backTo='';
    if(location.hash.startsWith('#style-')||location.hash==='#inquiry')history.replaceState(null,'',location.pathname+location.search);
    if(returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
    resume();
  };
  panel.oncancel=e=>{
    if(backTo && screen==='product'){e.preventDefault();closeOrBack()}
  };
  [panel].forEach(dialog=>dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) closeAll();
  }));
  function result(p){
    return `<div class="result"><button class="side" data-piece="${p.id}"><img src="${thumb(p)}" alt=""><span><strong>${p.name}</strong><small>${p.spec}</small></span></button>${saveBtn(p)}</div>`;
  }
  function openDrawer(name){
    if(name==='quote')return quote();
    backTo='';
    let title,body;
    if(name==='menu'){
      title='Dinghe';
      body=`<nav><a href="index.html">Home</a><a href="collections.html">Collections</a><a href="collections.html?view=model">On model</a><a href="lookbook.html">Lookbook</a><a href="our-story.html">Our Story</a><a href="wholesale.html">Wholesale &amp; Customization</a><a href="contact.html">Contact</a><button data-open="saved">Saved styles (${saved.size})</button><a href="lookbook.html#campaign">Campaign films</a></nav>
       <a class="under" href="assets/Dinghe-Wholesale.pdf" download>Download catalog ${icon('download')}</a><button class="btn dark" data-open="quote">Request a quote</button>`;

    } else if(name==='search'){
      title='Search <em>styles</em>';
      body=`<div class="search-form">${icon('search')}<input type="search" aria-label="Search the catalog" placeholder="Search by style, size or finish"></div>
        <p id="match-count" role="status"></p><div id="results"></div>`;
    } else if(name==='saved'){
      title='Saved <em>styles</em>';
      body=saved.size?`<p>Choose a style to specify the finish, size and quantity for your quote.</p>${[...saved].map(id=>result(byId.get(id))).join('')}
        <button class="btn dark" data-open="quote">Review inquiry (${items.length})</button>`:
        `<div class="empty"><p>Save styles with the bookmark icon as you browse. Your selection stays in this browser.</p></div>`;
      body+=' <a href="collections.html" class="btn outline">Browse styles</a>';
    } else return;
    openView(name,`<div class="drawer"><h2 id="panel-title">${title}</h2>${body}</div>`);
    if(name==='search'){
      const field=$('.search-form input');
      field.value=searchTerm;
      field.oninput=()=>{
        searchTerm=field.value;
        const norm=s=>s.toLowerCase().replace(/(\d)\s+mm/g,'$1mm').replaceAll('–','-');
        const terms=norm(field.value.trim()).split(/\s+/);
        const matches=CATALOG.filter(p=>{
          const text=norm([p.name,p.id,p.spec,categories[p.cat],...p.colors,p.stone,...p.sizes,p.stone==='Cubic zirconia'?'cz':''].join(' '));
          return terms.every(term=>text.includes(term));
        });
        $('#match-count').textContent=matches.length+' '+(matches.length===1?'style':'styles');
        $('#results').innerHTML=matches.length ? matches.map(result).join('') :
          '<div class="empty"><p>No matching styles. Try “Cuban”, “4 mm” or “gold”.</p><button class="btn outline" data-reset>Clear search</button></div>';
      };
      field.oninput();field.focus();
    }
  }
  function qtyControl(amount,index='') {
    return `<div class="qty"><button type="button" class="ic" data-step="-1" aria-label="Decrease quantity">${icon('minus')}</button>
     <input type="number" inputmode="numeric" min="1" max="999999" step="1" required value="${amount}" name="quantity" aria-label="Quantity in pieces" data-index="${index}">
     <button type="button" class="ic" data-step="1" aria-label="Increase quantity">${icon('plus')}</button></div>`;
  }
  function quantity(n) {return Math.min(999999,Math.max(1,Math.round(Number(n))||1))}

  function product(id,page=false){
    const p=byId.get(id); if(!p)return;
    const params=new URLSearchParams(location.search);
    const preset=params.get('finish');
    const startOnModel=page?modelQuery():showModels && !panel.open;
    const first=page && p.colors.includes(preset)?preset:startOnModel?p.modelFinish:['bubble-king-22','diamond-cut-12','dragon','jet-set'].includes(p.id)?'Gold':p.colors[0];
    const tag=page?'h1':'h2',suggested=!page?'<a class="under" data-full>Full details</a>':'';
    const wearable=page&&p.id==='tennis-chain-4';
    const take=wearable?`<div class="try-on" hidden><video id="wear" data-src="assets/films/graphite.mp4?v=7" poster="assets/films/graphite.webp?v=7" aria-label="Tennis Chain 4, on model" autoplay muted loop playsinline webkit-playsinline disablepictureinpicture disableremoteplayback preload="none"></video></div>`:'';
    const markup=`<div class="gallery">${take}
      <button type="button" class="zoom" aria-label="Zoom product image" aria-pressed="false"><img src="${allPhotos(p,first)[0][0]}" alt="${p.name}"><span class="round">${icon('expand')}</span></button>
      <button class="view-model" type="button" aria-pressed="false">On model</button><span class="gallery-label" aria-live="polite"></span><div class="gallery-strip" role="group" aria-label="Product views"></div></div>
      <div class="detail"><p class="kicker">${categories[p.cat]}</p><${tag} ${page?'':'id="panel-title"'}>${p.name}</${tag}>
      <span class="spec">${p.spec} &nbsp;·&nbsp; ${p.stone}</span><p>${p.desc}</p>
      <form class="configure" ${page?'id="configure"':''}>
       <div class="options"><fieldset><legend>Plated finish</legend><div class="choices">
        ${p.colors.map(c=>`<label><input type="radio" name="finish" value="${c}" ${first===c?'checked':''}><span><i class="swatch ${c}"></i>${colors[c]}</span></label>`).join('')}
       </div></fieldset>
       <div class="form-row"><label>${p.sizes[0]==='Pendant only'?'Configuration':'Length'}<select class="select" name="size">${p.sizes.map(s=>`<option>${s}</option>`).join('')}</select></label>
       <div><div style="font-size:.875rem;margin-bottom:7px">Quantity (pcs)</div>${qtyControl(1)}</div></div></div>
       <div class="detail-foot"><button class="btn dark" type="submit">Add to inquiry</button>${saveBtn(p)}</div>
      </form><div class="detail-actions"><button class="under" data-share>${icon('copy')} Copy style link</button>${suggested}</div>
      <div class="panel-note" role="status"></div></div>`;
    if(page)$('#product').innerHTML=markup;
    else{
      backTo=['saved','search'].includes(screen)?screen:'';
      openView('product','<div class="piece">'+markup+'</div>');
    }
    const scope=page?$('#product'):$('.piece',content), find=s=>$(s,scope);
    const zoom=find('.zoom'),full=find('.zoom img'),note=find('.panel-note'),form=find('.configure');
    let view=0,gallery=[],finish=first;
    const switcher=find('.view-model'),takeBox=find('.try-on'),wear=find('#wear');
    if(wear){registerClip(wear);swipe(wear,dir=>showImage(view+dir))}
    const sizeField=form.elements.size;
    if(page && p.sizes.includes(params.get('size')))sizeField.value=params.get('size');
    const url=()=>styleLink(p,finish,sizeField.value,gallery[view]?.[2]==='model');
    function updateLink(initial=false){
      if(find('[data-full]'))find('[data-full]').href=url();
      if(!initial && page && location.protocol!=='file:')history.replaceState(history.state,'',url());
    }
    sizeField.onchange=()=>updateLink();
    function showImage(i,initial=false){
      view=(i+gallery.length)%gallery.length;
      zoom.setAttribute('aria-pressed','false');
      const [src,caption,kind]=gallery[view];
      const isModel=kind==='model';
      if(wear){
        const active=kind==='wear';
        takeBox.hidden=!active;zoom.hidden=active;
        const s=clips.get(wear);
        const bounds=wear.getBoundingClientRect();
        s.visible=active&&bounds.bottom>0&&bounds.top<innerHeight;
        if(active&&!initial){s.run=!minimize();s.blocked=false}
        playback();
      }
      switcher.textContent=isModel?'Product':'On model';
      switcher.setAttribute('aria-pressed',String(isModel));
      switcher.setAttribute('aria-label',isModel?'Show product photo':'Show on model');
      find('.gallery').classList.toggle('is-model',isModel);
      updateLink(initial);
      if(page)relatedMode(isModel);
      full.src=src; full.alt=p.name+' — '+caption;find('.gallery-label').textContent=caption;
      $$('[data-image]',scope).forEach((el,j)=>el.setAttribute('aria-pressed',String(view===j)));
    }
    function chooseFinish(c,initial=false){
      // Only the signature style has a dedicated on-model photo for both finishes.
      const keepTake=gallery[view]?.[2]==='wear';
      const keepModel=initial?startOnModel:gallery[view]?.[2]==='model'&&(p.id==='tennis-chain-4'||c===p.modelFinish);
      finish=c;gallery=allPhotos(p,c);
      const hasTake=wearable && ['Silver','Gold'].includes(c);
      if(hasTake){
        const stem=c==='Gold'?'night':'graphite';
        wear.dataset.src=asset(stem+'.mp4');
        wear.poster=asset(stem+'.webp');
        wear.setAttribute('aria-label','Tennis Chain 4, '+c+' on model');
        gallery.push([wear.poster,'On model · '+c+' · Campaign','wear']);
      }
      find('.gallery-strip').innerHTML=gallery.map(([src,caption,kind],i)=>`<button data-image="${i}" data-kind="${kind||'product'}" aria-label="View ${caption}"><img src="${src}" alt=""></button>`).join('');
      $$('[data-image]',scope).forEach(el=>el.onclick=()=>showImage(+el.dataset.image));
      showImage(keepModel ? 1 : hasTake&&(initial||keepTake)&&!minimize()?gallery.length-1:0,initial);
    }
    switcher.onclick=()=>showImage(view===1?0:1);
    chooseFinish(first,true);
    $$('input[name=finish]',scope).forEach(input=>input.onchange=()=>chooseFinish(input.value));
    swipe(zoom,dir=>showImage(view+dir));
    zoom.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();showImage(view+(e.key==='ArrowLeft'?-1:1))}};
    function origin(e){
      const b=zoom.getBoundingClientRect();
      zoom.style.setProperty('--origin',e.clientX||e.clientY?`${100*(e.clientX-b.left)/b.width}% ${100*(e.clientY-b.top)/b.height}%`:'50% 50%');
    }
    zoom.onclick=e=>{origin(e);zoom.setAttribute('aria-pressed',String(zoom.getAttribute('aria-pressed')!=='true'))};
    zoom.onpointermove=e=>{if(e.pointerType==='mouse' && zoom.getAttribute('aria-pressed')==='true')origin(e)};
    find('[data-share]').onclick=()=>copy(url(),'Style link copied.',note);
    form.onsubmit=e=>{
      e.preventDefault();
      const data=new FormData(form),size=data.get('size'),color=data.get('finish'),qty=quantity(data.get('quantity'));
      const existing=items.find(i=>i.id===p.id&&i.color===color&&i.size===size);
      if(existing){
        if(existing.qty+qty>999999){note.textContent='Please use project details for quantities over 999,999.';return}
        existing.qty+=qty;
      }else items.push({id,color,size,qty});
      sync();quote(p.name+' added to your inquiry.');
    };
    sync();
  }
  async function copy(value,message,note){
    const done=()=>{if(note){note.textContent=message;note.scrollIntoView({block:'nearest'})}else announce(message)};
    try{await navigator.clipboard.writeText(value);done();return}catch{}
    const el=document.createElement('textarea');el.className='entry';el.readOnly=true;el.value=value;
    const holder=note||$('#notice');holder.replaceChildren(el);el.focus();el.select();
    try{if(document.execCommand('copy')){el.remove();done();return}}catch{}
    if(note){note.prepend('Select and copy the text below.');note.scrollIntoView({block:'nearest'})}
    else{el.remove();window.prompt('Select and copy',value)}
  }

  function pieceCount(n){return n.toLocaleString('en-US')+(n===1?' pc':' pcs')}
  function requestText(){
    const lines=items.map((row,i)=>`${i+1}. ${byId.get(row.id).name} / ${colors[row.color]} / ${row.size} / ${pieceCount(row.qty)}`);
    return ['Hello Dinghe,','','Request: '+draft.type,
     draft.buyerName.trim()?'Contact: '+draft.buyerName.trim():null,
     draft.email.trim()?'Email: '+draft.email.trim():null,
     draft.company.trim()?'Company: '+draft.company.trim():null,
     draft.country.trim()?'Ship to: '+draft.country.trim():null,'',...lines,
     items.length?'Total: '+pieceCount(sum()):null,'',draft.notes.trim()||null,
     'Please confirm minimum quantities, unit pricing, sample availability and lead time.','','Thank you.'].filter(x=>x!==null).join('\r\n');
  }
  function sum(){return items.reduce((n,item)=>n+item.qty,0)}
  function prepareDownload(event){
    const q=value=>'"'+String(value).replace(/^[\s]*[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"';
    const rows=[['Dinghe Jewelry','Request',draft.type],['WeChat',wechat],['Contact',draft.buyerName],['Email',draft.email],['Company',draft.company],['Destination',draft.country],
      ['Style','Finish','Length or configuration','Quantity (pcs)','Stone','Reference','Style URL'],
      ...items.map(i=>[byId.get(i.id).name,colors[i.color],i.size,i.qty,byId.get(i.id).stone,i.id,styleLink(byId.get(i.id),i.color,i.size)]),
      ['Total','','',sum()],['Notes',draft.notes]];
    const csv='\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n');
    const file=new Blob([csv],{type:'text/csv;charset=utf-8;'});
    const link=event.currentTarget;
    const href=URL.createObjectURL(file);
    link.href=href;
    setTimeout(()=>URL.revokeObjectURL(href),60000);
  }
  function refreshPreview() {
    const preview=$('#inquiry-text',content);
    if(!preview)return;
    const y=preview.scrollTop;
    preview.value=requestText();
    preview.scrollTop=y;
    $('.panel-note',content).textContent='';
  }
  function syncQty(input) {
    const i=input.dataset.index;
    if(i!=='' && items[i]){
      items[i].qty=quantity(input.value);sync();
      $('#total').textContent=pieceCount(sum());refreshPreview();
    }
  }
  function quote(message=''){
    backTo='';
    const rows=items.map((row,i)=>{
      const p=byId.get(row.id);
      return `<div class="quote-item">
       <img src="${chosenPhoto(p,row.color)}" alt=""><div><a href="${styleLink(p,row.color,row.size)}" class="quote-style">${p.name}</a><small>${colors[row.color]} · ${row.size}</small>${qtyControl(row.qty,i)}</div>
       <button class="ic" data-delete="${i}" type="button" aria-label="Remove ${p.name}">${icon('cross')}</button></div>`;
    }).join('');
    openView('quote',`<div class="drawer">
      <p class="kicker">Trade desk</p>
      <h2 id="panel-title">Your <em>inquiry</em></h2>
      <p role="status">${message || (items.length?'Review your selections and copy your request for WeChat.':'Describe your project or choose styles from the catalog.')}</p>
      <div class="quote-list">${rows}</div>
      <div class="quote-total"><a class="under" href="collections.html${showModels?'?view=model':''}">${items.length?'Add more styles':'Choose styles'}</a>
        <span id="total">${items.length?pieceCount(sum()):''}</span></div>
      <form class="buyer">
        <label>Inquiry type<select name="type" class="select"><option>Wholesale pricing</option><option>Sample request</option><option>Custom development</option></select></label>
        <div class="form-row"><label>Company<input name="company" class="entry" maxlength="100" autocomplete="organization"></label><label>Destination<input name="country" placeholder="Country / ZIP" class="entry" maxlength="100"></label></div>
        <details class="buyer-contact"><summary>Contact details <span>(optional)</span></summary>
          <label>Your name<input class="entry" name="buyerName" maxlength="100" autocomplete="name"></label>
          <label>Email<input type="email" class="entry" name="email" maxlength="180" autocomplete="email" inputmode="email"></label>
        </details>
        <label>Project details<textarea name="notes" class="entry" placeholder="Styles, quantities, target date, custom design or packaging…" maxlength="2000" ${items.length?'':'required'}></textarea></label>
        <section class="wechat-box"><button class="copy-id" type="button" data-wechat aria-label="Copy WeChat ID ${wechat}">${icon('chat')} WeChat <b>${wechat}</b> ${icon('copy')}</button>
        <p class="hint">Add this ID in WeChat first. Then copy the inquiry and send it in your chat.</p></section>
        <details class="buyer-contact inquiry-preview">
          <summary>Preview inquiry</summary>
          <textarea class="entry" aria-label="Inquiry text" id="inquiry-text" rows="8" spellcheck="false" readonly></textarea>
          <button class="under" type="button" data-select-inquiry>Select all text</button>
          <p class="hint">You can also copy this text manually and paste it into WeChat.</p>
        </details>
        <button class="btn dark" type="submit">Copy inquiry for WeChat</button>
      </form>
      <div class="quote-tools"><a class="under" href="data:text/csv;charset=utf-8," download="Dinghe-inquiry.csv" data-csv>${icon('download')} Download CSV</a>
       ${navigator.share?'<button class="under" data-native>Share inquiry</button>':''}</div>
      <div class="panel-note" role="status"></div></div>`);
    const form=$('.buyer'),note=$('.panel-note',content);
    for(const key of Object.keys(draft)){
      const field=form.elements.namedItem(key);field.value=draft[key];
      field.oninput=()=>{draft[key]=field.value;field.setCustomValidity('');rememberDraft();refreshPreview()};
    }
    const preview=$('#inquiry-text',form);
    refreshPreview();
    $('[data-select-inquiry]',form).onclick=()=>{
      preview.focus({preventScroll:true});
      preview.select();
      preview.setSelectionRange(0,preview.value.length);
    };
    const contactFields=$('details.buyer-contact',form);
    contactFields.open=!!(draft.buyerName||draft.email);
    form.elements.email.addEventListener('invalid',()=>{contactFields.open=true});
    $('[data-csv]').onclick=prepareDownload;
    function check(){
      if(!items.length&&!draft.notes.trim())form.elements.notes.setCustomValidity('Choose a style or tell us about your project.');
      return form.reportValidity();
    }
    form.onsubmit=e=>{
      e.preventDefault();
      if(check())copy(preview.value,'Copied. Paste into your WeChat conversation with '+wechat+' and tap Send.',note);
    };
    if($('[data-native]'))$('[data-native]').onclick=async()=>{
      if(!check())return;
      try{await navigator.share({text:requestText(),title:'Dinghe wholesale inquiry'})}
      catch(err){if(err.name!=='AbortError')copy(requestText(),'Copied. Paste the request into WeChat.',note)}
    };
  }
  function rememberDraft(){try{sessionStorage.setItem('dinghe.draft',JSON.stringify(draft))}catch{}}
  try{
    const previous=JSON.parse(sessionStorage.getItem('dinghe.draft')||'{}');
    for(const k in draft)if(typeof previous[k]==='string')draft[k]=previous[k].slice(0,2000);
  }catch{}
  content.addEventListener('input',e=>{
    if(e.target.matches('.qty input')&&e.target.validity.valid)syncQty(e.target);
  });
  content.addEventListener('change',e=>{
    if(e.target.matches('.qty input')){e.target.value=quantity(e.target.value);syncQty(e.target)}
  });
  document.addEventListener('click',e=>{
    const el=e.target.closest('button,a');
    if(!e.target.closest('#categories,.nav-toggle'))menu(false);
    if(!el)return;
    const d=el.dataset;
    if('filter' in d){
      renderGrid(d.filter);
      if(grid.dataset.front==='0')history.replaceState(null,'',location.pathname+location.search+(d.filter==='all'?'':'#'+d.filter));
    }else if('open' in d){
      if(d.kind){draft.type=d.kind;rememberDraft()}
      openDrawer(d.open);
    }else if('piece' in d)product(d.piece);
    else if('close' in d){closeOrBack()}
    else if('keyword' in d)copy(DINGHE.keyword,'Search terms copied. Paste them in the 1688 search bar.');
    else if('company' in d)copy(DINGHE.company,'Company name copied. Paste it in the 1688 search bar.');
    else if('wechat' in d)copy(wechat,'WeChat ID copied. Search for '+wechat+' in WeChat.',panel.open?$('.panel-note',content):null);
    else if('save' in d){
      const adding=!saved.has(d.save);
      if(adding)saved.add(d.save);else saved.delete(d.save);
      sync();
      if(screen==='saved')openDrawer('saved');
      else if(!panel.open)announce(adding?'Style saved':'Style removed from saved');
      else if(screen==='product')$('.panel-note',content).textContent=adding?'Style saved.':'Removed from saved styles.';
    }else if('step' in d){
      const field=$('input',el.closest('.qty'));field.value=quantity(+field.value+Number(d.step));syncQty(field);
    }else if('delete' in d){
      const pos=+d.delete,y=panel.scrollTop;items.splice(pos,1);sync();quote();panel.scrollTop=y;
    }else if('reset' in d){searchTerm='';openDrawer('search')}
    else if(el.matches('a[href^="#"]')&&panel.open)closeAll();
  });
  function deepLink(){
    const hash=location.hash.slice(1);
    if(hash.startsWith('style-')&&byId.has(hash.slice(6)))product(hash.slice(6));
    if(hash==='inquiry')quote();
    if(hash==='film'){if($('#campaign'))$('#campaign').scrollIntoView();else location.replace('lookbook.html#campaign')}
    if(grid&&grid.dataset.front==='0')renderGrid(hash);
  }
  if($('#product'))product($('#product').dataset.id,true);
  gridMode(showModels);renderGrid();sync();addEventListener('hashchange',deepLink);deepLink();
})();
