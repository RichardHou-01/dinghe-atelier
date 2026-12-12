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
    const index=finishes[p.id]?.[finish];
    return index ? photo(p,index) : thumb(p);
  }
  const colors = {Silver:'Silver',Gold:'Gold',Rose:'Rose gold'};
  const categories = {chains:'Cuban Links',tennis:'Tennis',pendants:'Pendants'};
  const email = $('footer .email').textContent;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = $('#panel'), film = $('#film'), content = $('.panel-body');
  const isOpen = () => panel.open || film.open;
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
  const draft = {type:'Wholesale pricing',company:'',country:'',notes:''};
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
  const onScroll = () => {
    head.classList.toggle('stuck', scrollY > 42);
    if (scrollY < stage.offsetHeight + 60 && !reduced.matches) {
      $('.visual').style.setProperty('--shift', Math.max(0,scrollY * .13) + 'px');
    }
  };
  addEventListener('scroll',onScroll,{passive:true});
  onScroll();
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

  /* Campaign. Points track metal edges and stones in the three source images.
     The light pass runs only while the cover is on screen. */
  const campaigns = [
    {title:'Cuban <em>Links</em>',id:'bubble-king-22',caption:'22 mm · Gold finish',
     text:'Hand-set pavé chains in three finishes, crafted in Guangzhou for brands and wholesale buyers.',
     glints:[[694,223],[816,550],[1054,424],[1011,755],[1288,792],[1491,703],[1346,430],[1584,285],[945,434],[912,106],[747,482],[1156,503]]},
    {title:'Tennis <em>Jewelry</em>',id:'fade-tennis',caption:'3–5 mm · Silver finish',
     text:'From a single line of round stones to graduated settings, explore chains and bracelets for your collection.',
     glints:[[1253,727],[1186,792],[1443,640],[1508,513],[1110,718],[882,653],[1588,390],[995,734],[788,494]]},
    {title:'<em>Pendants</em>',id:'lionhead-xl',caption:'Lion pendant · Silver finish',
     text:'Sculpted silhouettes with hand-set stones. Choose a standalone pendant or pair it with a chain.',
     glints:[[1352,94],[1320,418],[1100,342],[1258,573],[1054,624],[1408,704],[957,406],[1209,861],[1493,317]]}
  ];
  const layers = $$('.campaign');
  const frames = layers.map(layer => {
    const frame = document.createElement('div'), image = $('img',layer);
    frame.className = 'frame';frame.append(image);layer.append(frame);
    return frame;
  });
  const glimmer = document.createElement('canvas');
  glimmer.width = 1672; glimmer.height = 941; glimmer.className = 'glimmer';
  const light = glimmer.getContext('2d');
  const totalTime = 14500;
  let current = 0, elapsed = 0, tick = 0, lastRender = 0, playing = !reduced.matches, visible = true, frameTask = 0;
  let cursor = null;
  function star(x,y,r,opacity,angle) {
    if(r < .2 || !light) return;
    light.save();light.translate(x,y);light.rotate(angle);light.globalAlpha = opacity;
    const halo=light.createRadialGradient(0,0,0,0,0,r*.84);
    halo.addColorStop(0,'rgba(255,255,255,1)');halo.addColorStop(.12,'rgba(255,247,222,.6)');
    halo.addColorStop(.38,'rgba(255,220,163,.16)');halo.addColorStop(1,'rgba(255,217,169,0)');
    light.fillStyle=halo;light.fillRect(-r,-r,r*2,r*2);
    light.fillStyle='#fff9e9';
    for(let a=0;a<4;a++){
      light.beginPath();light.moveTo(-r*.065,0);light.quadraticCurveTo(-1,-1,0,-r);
      light.quadraticCurveTo(1,-1,r*.065,0);light.fill();light.rotate(Math.PI/2);
    }
    light.restore();
  }
  function paint(t) {
    if (!light) return;
    light.clearRect(0,0,1672,941);
    for(const [i,[x,y]] of campaigns[current].glints.entries()){
      const v = (t/980 + i*1.753) % 5.7;
      const near = cursor ? Math.max(0, 1-Math.hypot(cursor.x-x,cursor.y-y)/190) : 0;
      const brightness = Math.min(1, near + (v < 1.24 ? Math.sin(Math.PI*v/1.24)**3 : 0));
      if(brightness > .03) star(x,y,brightness*(33+8*(i%3)),brightness*.94,t/3500+i);
    }
  }
  stage.addEventListener('pointermove',e => {
    if (e.pointerType !== 'mouse' || reduced.matches) return;
    const box=glimmer.getBoundingClientRect();
    cursor={x:1672*(e.clientX-box.left)/box.width,y:941*(e.clientY-box.top)/box.height};
  });
  stage.addEventListener('pointerleave',()=>{cursor=null});
  function run(t) {
    if(!playing || !visible || document.hidden || isOpen()) {frameTask=0;return}
    if(tick) elapsed += Math.min(t-tick,150);
    tick=t;
    if(elapsed>=totalTime) change(current+1);
    if(t-lastRender>40){
      stage.style.setProperty('--fraction',.24+.76*elapsed/totalTime);
      paint(elapsed);lastRender=t;
    }
    frameTask=requestAnimationFrame(run);
  }
  function playback() {
    const control = $('#autoplay');
    for(const frame of frames) for(const anim of frame.getAnimations()){
      if(anim.transitionProperty==='transform' && !playing)anim.finish();
    }
    control.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow');
    control.innerHTML=icon(playing?'pause':'play');
    $('.headline').setAttribute('aria-live',playing?'off':'polite');
    stage.classList.toggle('paused',!playing);
    if(!playing) {light?.clearRect(0,0,1672,941);stage.style.setProperty('--fraction',1)}
    if(frameTask) cancelAnimationFrame(frameTask);
    tick=0;
    frameTask=requestAnimationFrame(run);
  }
  function change(next,manual=false) {
    if(manual) playing=false;
    current=(next+campaigns.length)%campaigns.length;
    elapsed=0;
    const c=campaigns[current], p=byId.get(c.id);
    stage.dataset.current=current;
    layers.forEach((el,i)=>el.classList.toggle('active',i===current));
    frames[current].append(glimmer);
    $('.headline').innerHTML=`<h1>${c.title}</h1><p>${c.text}</p>`;
    $('[data-hero-link]').dataset.jump=p.cat;
    $('.feature').dataset.piece=p.id;
    $('.feature strong').textContent=p.name;
    $('.feature small').textContent=c.caption;
    $('.feature').setAttribute('aria-label','View '+ p.name);
    $('#number').textContent='0'+(current+1);
    $$('[data-slide]').forEach((el,i)=>el.setAttribute('aria-current',String(i===current)));
    if(manual)playback();
  }
  $('#autoplay').onclick=()=>{playing=!playing;playback()};
  stage.addEventListener('keydown', e=>{
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {e.preventDefault();change(current+(e.key==='ArrowRight'?1:-1),true)}
  });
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
  swipe(stage,dir=>change(current+dir,true));
  change(0);playback();

  /* Only fetch the turntable when the workshop is near the viewport. */
  const gem = $('#cut'), slider=$('#rotation');
  let autoSpin=!reduced.matches && !navigator.connection?.saveData, inView=false;
  function spin(){
    if(autoSpin && inView && !document.hidden && !isOpen()) {
      gem.play().catch(err=>{if(err.name!=='AbortError'){autoSpin=false;spin()}});
    } else gem.pause();
    $('#spin-toggle').innerHTML=icon(autoSpin?'pause':'play');
    $('#spin-toggle').setAttribute('aria-label', autoSpin?'Pause rotation':'Play rotation');
  }
  $('#spin-toggle').onclick=()=>{autoSpin=!autoSpin;spin()};
  slider.oninput=()=>{
    autoSpin=false;spin();
    const seek=()=>gem.currentTime=Math.min(gem.duration-.045,Number(slider.value)/24);
    if(gem.readyState) seek(); else {gem.addEventListener('loadedmetadata',seek,{once:true});gem.load()}
  };
  gem.ontimeupdate=()=>{
    if(!gem.paused) slider.value=Math.round(gem.currentTime*24);
  };
  gem.onerror=()=>{$('.spin-control').hidden=true;slider.hidden=true};
  const scenes=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.target===stage){visible=entry.isIntersecting;playback()}
    else if(entry.target===gem){inView=entry.isIntersecting;spin()}
    else if(entry.isIntersecting){entry.target.classList.remove('pending');scenes.unobserve(entry.target)}
  }));
  scenes.observe(gem);scenes.observe(stage);
  $$('.reveal').forEach(el=>{el.classList.add('pending');scenes.observe(el)});
  document.addEventListener('visibilitychange',()=>{spin();playback();if(document.hidden) $('video',film).pause()});
  reduced.addEventListener('change',()=>{playing=autoSpin=!reduced.matches;spin();playback()});

  /* Collections */
  let collection='all', expanded=false;
  const saveBtn = (p,extra='') => `<button type="button" class="ic ${extra}" data-save="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="${saved.has(p.id)?'Unsave':'Save'} ${p.name}">${icon('save')}</button>`;
  function renderGrid(cat=collection,showAll=false) {
    collection=cat;expanded=showAll;
    const matches=CATALOG.filter(p=>cat==='all'||p.cat===cat);
    $('#grid').innerHTML=matches.slice(0,expanded?18:6).map((p,i)=>`
      <article class="card" style="--i:${i%3}">
        <button type="button" class="media" data-piece="${p.id}" aria-label="View ${p.name}">
          <img loading="lazy" src="${thumb(p)}" alt="${p.name}, ${p.spec}" width="512" height="512">
          <span>View details</span>
        </button>
        ${saveBtn(p,'save-card')}
        <button type="button" class="p-title" data-piece="${p.id}"><h3>${p.name}</h3>${icon('plus')}</button>
        <div class="p-caption"><span>${p.spec}</span><span class="dots" aria-hidden="true">${p.colors.map(c=>`<i class="swatch ${c}"></i>`).join('')}</span></div>
      </article>`).join('');
    $$('.media').forEach(button=>button.addEventListener('pointerenter', e=>{
      if(e.pointerType!=='mouse'||$('.alt',button))return;
      const p=byId.get(button.dataset.piece);
      if(['tennis-chain-4','tennis-classic','t-square-20','portrait'].includes(p.id))return;
      const image=new Image();image.className='alt';image.alt='';
      image.onload=()=>image.classList.add('show');image.src=photo(p,1);
      button.insertBefore(image,$('span',button));
    }));
    $('#count').textContent=matches.length+' styles';
    $('#more').hidden=expanded||matches.length<=6;
    $$('[data-filter]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===cat)));
  }
  $('#more').onclick=()=>{
    renderGrid(collection,true);
    $$('.media')[6].focus({preventScroll:true});
    $$('.media')[6].scrollIntoView({block:'center'});
  };
  renderGrid();sync();

  /* Dialog navigation */
  let screen='',backTo='',searchTerm='',returnFocus=null;
  function openView(name,markup) {
    menu(false);
    if(film.open) film.close();
    if(!panel.open) returnFocus=document.activeElement;
    panel.className=name;
    screen=name;
    content.innerHTML=markup;
    if(!panel.open) panel.showModal();
    panel.scrollTop=0;
    const heading=$('#panel-title');
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
    spin();playback();
  }
  function closeAll(){
    if(panel.open)panel.close();
    if(film.open)film.close();
  }
  function closeOrBack() {
    if(screen==='product' && backTo) openDrawer(backTo); else closeAll();
  }
  function resume(){
    if(!isOpen()){spin();playback()}
  }
  panel.onclose=()=>{
    screen='';backTo='';
    if(location.hash.startsWith('#style-'))history.replaceState(null,'',location.pathname+location.search);
    if(returnFocus?.isConnected && !film.open) returnFocus.focus({preventScroll:true});
    resume();
  };
  panel.oncancel=e=>{
    if(backTo && screen==='product'){e.preventDefault();closeOrBack()}
  };
  film.onclose=()=>{$('video',film).pause();resume()};
  [film,panel].forEach(dialog=>dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) closeAll();
  }));
  function playFilm(){
    menu(false);
    if(panel.open)panel.close();
    film.showModal();
    spin();playback();
    const player=$('video',film);
    player.currentTime=0;
    player.play().catch(()=>{ /* The native play control remains available. */ });
  }
  function result(p){
    return `<div class="result"><button class="side" data-piece="${p.id}"><img src="${thumb(p)}" alt=""><span><strong>${p.name}</strong><small>${p.spec}</small></span></button>${saveBtn(p)}</div>`;
  }
  function openDrawer(name){
    if(name==='film') return playFilm();
    if(name==='quote') return quote();
    backTo='';
    let title, body;
    if(name==='menu'){
      title='Dinghe <em>Jewelry</em>';
      body=`<nav><a href="#collections" data-jump="all">All collections</a>
        ${Object.entries(categories).map(([id,label])=>`<a href="#collections" data-jump="${id}">${label}</a>`).join('')}
        <a href="#craft">Craftsmanship</a><a href="#trade">Wholesale</a>
        <button data-open="saved">Saved styles (${saved.size})</button>
        <button data-open="film">Watch film</button></nav>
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
      body+=' <a href="#collections" class="btn outline">Browse styles</a>';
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
  function product(id){
    const p=byId.get(id);
    if(!p) return;
    backTo=['saved','search'].includes(screen)?screen:'';
    const initial=['bubble-king-22','diamond-cut-12','dragon','jet-set'].includes(p.id)?'Gold':p.colors[0];
    openView('product',`<div class="piece">
      <div class="gallery">
        <button type="button" class="zoom" aria-label="Zoom product photo" aria-pressed="false">
          <img alt="${p.name} — view 1" src="${photo(p)}"><span class="round">${icon('expand')}</span>
        </button>
        <div class="gallery-strip">${p.photos.map((_,i)=>`<button data-image="${i}" aria-label="Photo ${i+1}" aria-pressed="${i===0}"><img src="${photo(p,i)}" alt=""></button>`).join('')}</div>
      </div>
      <div class="detail"><p class="kicker">${categories[p.cat]}</p><h2 id="panel-title">${p.name}</h2>
        <span class="spec">${p.spec} &nbsp;·&nbsp; ${p.stone}</span><p>${p.desc}</p>
        <form id="configure">
        <div class="options">
          <fieldset><legend>Finish</legend><div class="choices">
            ${p.colors.map(c=>`<label><input type="radio" name="finish" value="${c}" ${initial===c?'checked':''}><span><i class="swatch ${c}"></i>${colors[c]}</span></label>`).join('')}
          </div></fieldset>
          <div class="form-row"><label>${p.sizes[0]==='Pendant only'?'Configuration':'Length'}<select class="select" name="size">${p.sizes.map(s=>`<option>${s}</option>`).join('')}</select></label>
          <div><div style="font-size:.875rem;margin-bottom:7px">Quantity (pcs)</div>${qtyControl(1)}</div></div>
        </div>
        <div class="detail-foot"><button class="btn dark" type="submit">Add to inquiry</button>${saveBtn(p)}</div>
        </form><button class="under" data-share>${icon('copy')} Copy style link</button><div class="panel-note" role="status"></div>
      </div></div>`);
    const zoom=$('.zoom'),full=$('.zoom img');
    let view=0;
    function showImage(i){
      view=(i+3)%3;
      zoom.setAttribute('aria-pressed','false');
      full.src=photo(p,view);full.alt=`${p.name} — view ${view+1}`;
      $$('[data-image]').forEach((el,j)=>el.setAttribute('aria-pressed',String(view===j)));
    }
    $$('[data-image]').forEach(el=>el.onclick=()=>showImage(+el.dataset.image));
    swipe(zoom,dir=>showImage(view+dir));
    $$('#configure [name=finish]').forEach(input=>input.onchange=()=>{
      const target=finishes[p.id]?.[input.value];
      if (target!=null) showImage(target);
    });
    function origin(e){
      const b=zoom.getBoundingClientRect();
      zoom.style.setProperty('--origin',e.clientX||e.clientY?`${100*(e.clientX-b.left)/b.width}% ${100*(e.clientY-b.top)/b.height}%`:'50% 50%');
    }
    zoom.onclick=e=>{origin(e);zoom.setAttribute('aria-pressed',String(zoom.getAttribute('aria-pressed')!=='true'))};
    zoom.onpointermove=e=>{if(e.pointerType==='mouse' && zoom.getAttribute('aria-pressed')==='true')origin(e)};
    $('[data-share]').onclick=()=>copy(location.href.split('#')[0]+'#style-'+p.id,'Style link copied.');
    $('#configure').onsubmit=e=>{
      e.preventDefault();
      const form=new FormData(e.target);
      const size=form.get('size'),color=form.get('finish'),qty=quantity(form.get('quantity'));
      const existing=items.find(i=>i.id===p.id && i.color===color && i.size===size);
      if(existing){
        if(existing.qty+qty>999999){$('.panel-note').textContent='Please use the notes field for orders above 999,999 pieces.';return}
        existing.qty+=qty;
      } else items.push({id,color,size,qty});
      sync();quote(p.name+' added to your inquiry.');
    };
  }

  /* Only style selections persist. Buyer text stays in memory until the page is closed. */
  function requestText(){
    const lines=items.map((row,i)=>`${i+1}. ${byId.get(row.id).name} / ${colors[row.color]} / ${row.size} / ${row.qty} pcs`);
    return ['Hello Dinghe,','','Request: '+draft.type,
     draft.company.trim()?'Company: '+draft.company.trim():null,
     draft.country.trim()?'Ship to: '+draft.country.trim():null,'',...lines,
     items.length?'Total: '+sum()+' pcs':null,'',draft.notes.trim()||null,
     'Please confirm minimum quantities, unit pricing, sample availability and lead time.','','Thank you.'].filter(x=>x!==null).join('\r\n');
  }
  function sum(){return items.reduce((n,item)=>n+item.qty,0)}
  async function copy(text,message){
    const note=$('.panel-note');
    try {await navigator.clipboard.writeText(text); note.textContent=message}
    catch{
      note.textContent='Select and copy the text below.';
      const box=document.createElement('textarea');box.className='entry';box.readOnly=true;box.value=text;
      note.append(box);box.focus();box.select();
      try { if(document.execCommand('copy'))note.textContent=message }catch{}
    }
  }
  function prepareDownload(event){
    const q=value=>'"'+String(value).replace(/^[\s]*[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"';
    const rows=[['Dinghe Jewelry','Request',draft.type],['Contact',email],['Company',draft.company],['Destination',draft.country],
      ['Style','Finish','Length or configuration','Quantity (pcs)','Stone','Reference'],
      ...items.map(i=>[byId.get(i.id).name,colors[i.color],i.size,i.qty,byId.get(i.id).stone,i.id]),
      ['Total','','',sum()],['Notes',draft.notes]];
    const csv='\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n');
    event.currentTarget.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);
  }
  function syncQty(input) {
    const i=input.dataset.index;
    if(i!=='' && items[i]){
      items[i].qty=quantity(input.value);sync();
      $('#total').textContent=sum().toLocaleString('en-US')+' pcs';
    }
  }
  function quote(message=''){
    backTo='';
    const rows=items.map((row,i)=>{
      const p=byId.get(row.id);
      return `<div class="quote-item">
       <img src="${chosenPhoto(p,row.color)}" alt=""><div><strong>${p.name}</strong><small>${colors[row.color]} · ${row.size}</small>${qtyControl(row.qty,i)}</div>
       <button class="ic" data-delete="${i}" type="button" aria-label="Remove ${p.name}">${icon('cross')}</button></div>`;
    }).join('');
    openView('quote',`<div class="drawer">
      <p class="kicker">Trade desk</p>
      <h2 id="panel-title">Your <em>inquiry</em></h2>
      <p role="status">${message || (items.length?'Review your selections and prepare an email to our team.':'Select pieces from the catalog or describe your project below.')}</p>
      <div class="quote-list">${rows}</div>
      <div class="quote-total"><a class="under" href="#collections">${items.length?'Add more styles':'Choose styles'}</a>
        <span id="total">${items.length?sum().toLocaleString('en-US')+' pcs':''}</span></div>
      <form class="buyer">
        <label>Inquiry type<select name="type" class="select"><option>Wholesale pricing</option><option>Sample request</option><option>Custom development</option></select></label>
        <div class="form-row"><label>Company<input name="company" class="entry" maxlength="100" autocomplete="organization"></label><label>Destination<input name="country" placeholder="Country / ZIP" class="entry" maxlength="100"></label></div>
        <label>Project details<textarea name="notes" class="entry" placeholder="Target quantities, timing, logo or packaging needs…" maxlength="2000" ${items.length?'':'required'}></textarea></label>
        <button class="btn dark" type="submit">Open email draft</button>
        <p class="hint">Send the draft in your mail app to <a class="email" href="mailto:${email}">${email}</a>. You can also copy or download the inquiry to send it yourself.</p>
      </form>
      <div class="quote-tools"><button class="under" data-copy>${icon('copy')} Copy inquiry</button><a class="under" href="data:text/csv;charset=utf-8," download="Dinghe-inquiry.csv" data-csv>${icon('download')} Download CSV</a></div>
      <div class="panel-note" role="status"></div>
    </div>`);
    const form=$('.buyer');
    for(const key of Object.keys(draft)){
      const field=form.elements.namedItem(key);
      field.value=draft[key];
      field.oninput=()=>{draft[key]=field.value;field.setCustomValidity('')};
    }
    $('[data-copy]').onclick=()=>copy(requestText(),'Inquiry copied. Paste it into an email to '+email+'.');
    $('[data-csv]').onclick=prepareDownload;
    form.onsubmit=e=>{
      e.preventDefault();
      if(!items.length && !draft.notes.trim()){
        form.elements.notes.setCustomValidity('Choose a style or tell us about your project.');
        form.reportValidity();return;
      }
      const url='mailto:'+email+'?subject='+encodeURIComponent('Dinghe | '+draft.type)+'&body='+encodeURIComponent(requestText());
      const note=$('.panel-note');
      if(url.length>1900){
        copy(requestText(),'This inquiry is too long for an email link. The full text has been copied. Paste it into an email to '+email+'.');
        note.scrollIntoView({block:'center'});return;
      }
      note.textContent='If your mail app didn’t open, copy this inquiry and email it to '+email+'.';
      location.href=url;
    };
  }
  content.addEventListener('input',e=>{
    if(e.target.matches('.qty input') && e.target.validity.valid) syncQty(e.target);
  });
  content.addEventListener('change',e=>{
    if(e.target.matches('.qty input')){e.target.value=quantity(e.target.value);syncQty(e.target)}
  });
  document.addEventListener('click',e=>{
    const el=e.target.closest('button,a');
    if(!e.target.closest('#categories,.nav-toggle'))menu(false);
    if(!el)return;
    const d=el.dataset;
    if('rotate' in d)change(current+Number(d.rotate),true);
    else if('slide' in d)change(+d.slide,true);
    else if('filter' in d)renderGrid(d.filter);
    else if('jump' in d){menu(false);closeAll();renderGrid(d.jump)}
    else if('open' in d)openDrawer(d.open);
    else if('piece' in d)product(d.piece);
    else if('close' in d){if(film.open)film.close();else closeOrBack()}
    else if('save' in d){
      const adding=!saved.has(d.save);
      if(adding)saved.add(d.save);else saved.delete(d.save);
      sync();
      if(screen==='saved')openDrawer('saved');
      else if(!panel.open)announce(adding?'Style saved':'Style removed from saved');
      else if(screen==='product')$('.panel-note').textContent=adding?'Style saved.':'Removed from saved styles.';
    }
    else if('step' in d){
      const field=$('input',el.closest('.qty'));field.value=quantity(+field.value+Number(d.step));syncQty(field);
    } else if('delete' in d){
      const pos=+d.delete, y=panel.scrollTop;items.splice(pos,1);sync();quote();panel.scrollTop=y;
    } else if('reset' in d){searchTerm='';openDrawer('search')}
    else if(el.matches('a[href^="#"]') && panel.open)closeAll();
  });
  function deepLink(){
    const id=location.hash.slice(7);
    if(location.hash.startsWith('#style-') && byId.has(id))product(id);
  }
  addEventListener('hashchange',deepLink);deepLink();
})();
