/* Mt.H Paints — front-end runtime v2 (editorial) */
(() => {
  let CONTENT = null;
  let LANG = localStorage.getItem('mth_lang') || 'en';
  const VALID = ['zh','vi','en','ja','ko'];
  if (!VALID.includes(LANG)) LANG = 'en';

  const $ = (s,c=document)=>c.querySelector(s);
  const $$ = (s,c=document)=>Array.from(c.querySelectorAll(s));

  const LANG_LABEL = { zh:'繁中', vi:'VN', en:'EN', ja:'JP', ko:'KR' };

  async function loadContent(){
    const r = await fetch('content.json');
    CONTENT = await r.json();
    render();
  }

  function getByPath(o,p){return p.split('.').reduce((x,k)=>x&&x[k]!==undefined?x[k]:null,o)}
  function setLangAttr(){
    const map={zh:'zh-Hant',vi:'vi',en:'en',ja:'ja',ko:'ko'};
    document.documentElement.lang=map[LANG];
  }

  function render(){
    if(!CONTENT)return;
    setLangAttr();
    const tr = CONTENT.i18n[LANG] || CONTENT.i18n.en;
    $('#langLabel').textContent = LANG_LABEL[LANG];

    $$('[data-i18n]').forEach(el=>{
      const v=getByPath(tr,el.dataset.i18n);
      if(v!=null && typeof v==='string') el.textContent=v;
    });
    $$('[data-i18n-ph]').forEach(el=>{
      const v=getByPath(tr,el.dataset.i18nPh);
      if(v!=null) el.placeholder=v;
    });
    $$('[data-i18n-list]').forEach(el=>{
      const arr=getByPath(tr,el.dataset.i18nList);
      if(Array.isArray(arr)) el.innerHTML=arr.map(t=>`<li>${esc(t)}</li>`).join('');
    });

    renderStats(tr);
    renderTimeline(tr);
    renderSeries(tr);
    renderPhases(tr);
    renderFactories(tr);
    renderExhibitions(tr);
    renderValues(tr);
    renderOffices(tr);
    renderVideos(tr);
    renderFooter(tr);
    applyImages();
  }

  function renderStats(tr){
    const c=$('#statsRow');
    if(!c||!tr.stats)return;
    c.innerHTML=tr.stats.map(s=>`
      <div class="stat">
        <span class="num">${esc(s.num)}</span>
        <span class="label">${esc(s.label)}</span>
      </div>`).join('');
  }

  function renderTimeline(tr){
    const c=$('#timeline');
    if(!c||!tr.timeline)return;
    c.innerHTML=tr.timeline.map(t=>`
      <li class="tl-item">
        <span class="tl-year">${esc(t.year)}</span>
        <span class="tl-title">${esc(t.title)}</span>
        <span class="tl-desc">${esc(t.desc)}</span>
      </li>`).join('');
  }

  function renderSeries(tr){
    const c=$('#seriesGrid');
    if(!c||!tr.products?.series)return;
    c.innerHTML=tr.products.series.map(s=>`
      <div class="series-item">
        <h4>${esc(s.name)}</h4>
        <p>${esc(s.desc)}</p>
      </div>`).join('');
  }

  function renderPhases(tr){
    const c=$('#phases');
    if(!c||!tr.transformation?.phases)return;
    c.innerHTML=tr.transformation.phases.map(p=>`
      <div class="phase">
        <div class="phase-num">${esc(p.code)}</div>
        <div class="phase-year">${esc(p.year)}</div>
        <h3 class="phase-title">${esc(p.title)}</h3>
        <p class="phase-tag">${esc(p.tagline)}</p>
        <ul class="phase-items">${(p.items||[]).map(i=>`<li>${esc(i)}</li>`).join('')}</ul>
      </div>`).join('');
  }

  function renderFactories(tr){
    const c=$('#facTable');
    if(!c||!tr.factories)return;
    const f=tr.factories;
    c.innerHTML=`
      <thead><tr>${f.headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${f.rows.map(r=>`<tr>${r.map(d=>`<td>${esc(d)}</td>`).join('')}</tr>`).join('')}</tbody>`;
  }

  function renderExhibitions(tr){
    const c=$('#exhGrid');
    if(!c||!tr.exhibitions?.items)return;
    c.innerHTML=tr.exhibitions.items.map(e=>`
      <div class="exh-row">
        <div class="date">${esc(e.date)}</div>
        <div class="name">${esc(e.name)}</div>
        <div class="place">${esc(e.place)}</div>
        <div class="arrow">→</div>
      </div>`).join('');
  }

  function renderValues(tr){
    const c=$('#valGrid');
    if(!c||!tr.values?.items)return;
    c.innerHTML=tr.values.items.slice(0,8).map((v,i)=>`
      <div class="val">
        <span class="val-num">${String(i+1).padStart(2,'0')}</span>
        <h4>${esc(v.title)}</h4>
        <p>${esc(v.desc)}</p>
      </div>`).join('');
  }

  function renderOffices(tr){
    const c=$('#offList');
    if(!c||!tr.contact?.offices)return;
    c.innerHTML=tr.contact.offices.map(o=>`
      <div class="off">
        <span class="off-tag">${esc(o.tag)}</span>
        <h4>${esc(o.name)}</h4>
        <p>${esc(o.addr)}</p>
        <p><a href="tel:${(o.phone||'').replace(/[^+\d]/g,'')}">${esc(o.phone)}</a></p>
      </div>`).join('');
  }

  function renderVideos(tr){
    const yt=CONTENT.youtube||{};
    [1,2].forEach(n=>{
      const c=$(`#videoSlot${n}`);
      if(!c)return;
      const id=yt[`video${n}_id`];
      const title=yt[`video${n}_title_${LANG}`]||yt[`video${n}_title_zh`]||`Video ${n}`;
      if(!id){ c.innerHTML=`<div class="vid-frame"><div class="vid-ph">No video set · 後台可設定</div></div>`; return; }
      c.innerHTML=`<div class="vid-frame" data-video-id="${id}"><div class="vid-ph">▶ Loading</div></div>`;
    });
    setupYouTubeAutoplay();
  }

  function renderFooter(tr){
    const c=$('#footerCols');
    if(!c)return;
    const off=(tr.contact?.offices||[]).slice(0,3);
    c.innerHTML=off.map(o=>`
      <div>
        <h5>${esc(o.tag)}</h5>
        <p>${esc(o.name)}</p>
        <p style="opacity:.7">${esc(o.addr)}</p>
        <p style="color:#3CDBC0">${esc(o.phone)}</p>
      </div>`).join('');
  }

  function applyImages(){
    if(!CONTENT.images)return;
    Object.entries(CONTENT.images).forEach(([slot,info])=>{
      $$(`[data-img-slot="${slot}"]`).forEach(el=>{
        if(el.tagName==='IMG'){el.src=info.src;el.alt=info.alt||''}
        else el.style.backgroundImage=`url('${info.src}')`;
      });
    });
  }

  function setupYouTubeAutoplay(){
    const frames=$$('.vid-frame');
    if(!frames.length)return;
    const io=new IntersectionObserver(es=>{
      es.forEach(e=>{
        const el=e.target;
        const id=el.dataset.videoId;
        if(e.isIntersecting && !el.dataset.loaded){
          el.innerHTML=`<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
          el.dataset.loaded='1';
        }
      });
    },{threshold:0.4});
    frames.forEach(f=>io.observe(f));
  }

  function setupHeaderScroll(){
    const h=$('#hdr');
    const on=()=>h.classList.toggle('scrolled',window.scrollY>12);
    window.addEventListener('scroll',on,{passive:true}); on();
  }

  function setupLangSwitch(){
    const btn=$('#langBtn'),menu=$('#langMenu');
    btn.addEventListener('click',e=>{e.stopPropagation();menu.classList.toggle('open')});
    document.addEventListener('click',()=>menu.classList.remove('open'));
    $$('[data-lang]',menu).forEach(b=>b.addEventListener('click',()=>{
      LANG=b.dataset.lang;localStorage.setItem('mth_lang',LANG);
      menu.classList.remove('open');render();
    }));
  }

  function setupBurger(){
    const b=$('#burger'),n=$('#hdrNav');
    b.addEventListener('click',()=>n.classList.toggle('open'));
    $$('a',n).forEach(a=>a.addEventListener('click',()=>n.classList.remove('open')));
  }

  function setupForm(){
    const f=$('#inquiryForm'),s=$('#formStatus');
    f.addEventListener('submit',e=>{
      e.preventDefault();
      const d=Object.fromEntries(new FormData(f));
      // Static site has no backend → open user's mail client
      const subject=encodeURIComponent('[Mt.H Paints Inquiry] '+(d.company||d.name||''));
      const body=encodeURIComponent(`Name: ${d.name||''}\nEmail: ${d.email||''}\nPhone: ${d.phone||''}\nCompany: ${d.company||''}\nLanguage: ${LANG}\n\n--- Message ---\n${d.message||''}`);
      window.location.href=`mailto:chenheyung@gmail.com?subject=${subject}&body=${body}`;
      s.textContent='Opening your email app… If nothing happens, please email chenheyung@gmail.com directly.';
      s.className='form-status success';
    });
  }

  function esc(s){return String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}

  document.addEventListener('DOMContentLoaded',()=>{
    setupHeaderScroll();
    setupLangSwitch();
    setupBurger();
    setupForm();
    loadContent();
  });
})();
