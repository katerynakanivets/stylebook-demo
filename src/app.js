(() => {
  const detail = document.querySelector('#detail');
  const detailContent = detail.querySelector('.dialog-content');
  const back = detail.querySelector('[data-back]');
  const detailLocation = detail.querySelector('.dialog-location');
  const catalog = [...document.querySelectorAll('#wardrobe [data-catalog-item]')];
  const outfits = [...document.querySelectorAll('#outfits [data-outfit-card]')];
  const screens = [...document.querySelectorAll('[data-screen]')];
  const nav = document.querySelector('.site-nav');
  const search = document.querySelector('#site-search');
  const searchInput = search.querySelector('input');
  const results = search.querySelector('.search-results');
  const searchStatus = search.querySelector('.search-status');
  const normalize = value => value.toLocaleLowerCase('uk').replace(/[’'ʼ`]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const searchGroups = [
    ['Навігація',[...nav.querySelectorAll('nav a'),...document.querySelectorAll('#inspiration a, .hero-action')].map(link=>({title:link.textContent.replace(/[↗→]/g,'').trim(),href:link.hash}))],
    ['Гардероб',catalog.map(card=>({title:card.querySelector('.item-title').textContent,href:`#${card.id}`,haystack:card.dataset.search}))],
    ['Образи',outfits.map(card=>({title:card.querySelector('.outfit-title').firstChild.textContent.trim(),href:`#look-${card.dataset.outfitId}`,haystack:card.dataset.search}))],
    ['Покупки',[...document.querySelectorAll('[data-wish]')].map(card=>({title:card.querySelector('h3').textContent,href:`#${card.id}`,haystack:card.dataset.search}))],
    ['Натхнення',[...document.querySelectorAll('[id^="pin-"] article[id], #lookbooks details[id], #capsules-0 .capsule-grid article[id]')].map(card=>({
      title:(card.querySelector('h3, summary')??card).textContent.trim(),href:`#${card.id}`,haystack:card.textContent
    }))]
  ].map(([label,rows])=>[label,rows.map(row=>({...row,name:normalize(row.title),index:normalize(row.haystack??row.title)}))]);
  const storageKey = 'effortless-edit-v1-feedback';
  let feedback = {};
  try { feedback = JSON.parse(localStorage.getItem(storageKey) ?? '{}') ?? {}; } catch {}
  const trail = [];
  let opener;

  function setVoteButtons() {
    for (const button of document.querySelectorAll('[data-vote]')) {
      button.setAttribute('aria-pressed', String(feedback[button.dataset.id] === button.dataset.vote));
    }
  }

  const libraries = [...document.querySelectorAll('[data-filters]')].map(form=>{
    const section=form.closest('.interactive-library');
    const isCatalog=form.dataset.filters==='catalog';
    const items=isCatalog?catalog:outfits;
    const batch=isCatalog?32:12;
    return {form,section,items,isCatalog,batch,limit:batch,more:section.querySelector('[data-more]'),empty:section.querySelector('[data-empty]')};
  });
  for(const card of [...catalog,...outfits]) card.dataset.searchIndex=normalize(card.dataset.search);

  function applyFilters(library) {
    const {form,items,isCatalog,limit,batch,more,empty}=library;
    const { search, group, season, class: classification, rating } = Object.fromEntries(new FormData(form));
    const query=normalize(search).split(' ').filter(Boolean);
    let matched = 0;
    for (const item of items) {
      const { dataset } = item;
      const vote = feedback[dataset.outfitId] ?? 'none';
      const show = query.every(word=>dataset.searchIndex.includes(word)) &&
        (!group || dataset.group === group) &&
        (!season || (!dataset.season && isCatalog) || dataset.season.split(' ').includes(season)) &&
        (!classification || dataset.class === classification) && (!rating || vote === rating);
      if (show) matched++;
      (item.closest('.outfit-anchor') ?? item).hidden = !show || matched>limit;
    }
    form.querySelector('output').value = matched>limit?`Показано ${limit} із ${matched}`:`Знайдено: ${matched}`;
    empty.hidden=matched!==0;
    more.hidden=matched<=limit;
    more.textContent=`Показати ще ${Math.min(batch,Math.max(0,matched-limit))}`;
  }

  for (const library of libraries) {
    const {form,more,batch}=library;
    const filter=()=>{library.limit=batch;applyFilters(library);};
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('input',filter);
    form.addEventListener('reset',()=>queueMicrotask(filter));
    more.addEventListener('click',()=>{
      const firstHidden = library.items.filter(card=>!(card.closest('.outfit-anchor')??card).hidden).length;
      library.limit+=batch;
      applyFilters(library);
      const newCard=library.items.filter(card=>!(card.closest('.outfit-anchor')??card).hidden)[firstHidden];
      newCard?.querySelector('button')?.focus({preventScroll:true});
    });
    applyFilters(library);
  }

  function navigate(focus=false) {
    const hash=location.hash.slice(1);
    const target=document.getElementById(hash)||document.getElementById('cover');
    const active=target.closest('[data-screen]')??screens[0];
    for(const screen of screens) screen.hidden=screen!==active;
    for(const link of nav.querySelectorAll('[data-nav], .nav-brand')) {
      if((link.dataset.nav??'cover')===active.dataset.screen) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    const library=libraries.find(entry=>entry.section.contains(target));
    if(library && target.hidden) {
      library.form.reset();
      const index=library.items.findIndex(card=>card===target || target.contains(card));
      queueMicrotask(()=>{
        library.limit=Math.max(library.batch,Math.ceil((index+1)/library.batch)*library.batch);
        applyFilters(library);
      });
    }
    for(let node=target;node&&node!==active;node=node.parentElement) {
      if(node.matches('details')) node.open=true;
    }
    if(detail.open) detail.close();
    if(focus || hash) requestAnimationFrame(()=>{
      const top=target===active || target===active.querySelector('.sheet') || target.id==='cover';
      if(top) window.scrollTo(0,0);
      else target.scrollIntoView();
      if(focus) {
        const heading=top?target.querySelector('h1,h2')??target:target;
        heading.setAttribute('tabindex','-1');
        heading.focus({preventScroll:true});
      }
    });
  }
  window.addEventListener('hashchange',()=>navigate(true));
  navigate();

  const todayForm=document.querySelector('#today-form');
  const dailyLooks=document.querySelector('#today-looks');
  const dailyStatus=document.querySelector('.today-status');
  const dailySelections=JSON.parse(document.querySelector('#today-selections').dataset.value);
  todayForm.addEventListener('submit',event=>{
    event.preventDefault();
    const {weather,occasion}=Object.fromEntries(new FormData(todayForm));
    const rows=dailySelections[weather]?.[occasion]??[];
    dailyLooks.replaceChildren();
    for(const row of rows) {
      const card=document.getElementById(`today-${row.id}`).content.cloneNode(true);
      const copy=card.querySelector('.mini-look-copy');
      if(!row.exact) {
        const tag=document.createElement('p');
        tag.className='small today-alternative';
        tag.textContent='Відповідає погоді · інша нагода';
        copy.prepend(tag);
      }
      const tip=document.createElement('p');
      tip.className='today-tip';
      tip.textContent=row.note;
      copy.append(tip);
      dailyLooks.append(card);
    }
    dailyStatus.textContent=rows.length===3?'Підібрано 3 образи.':rows.length?`Для цієї погоди є ${rows.length} з 3 образів.`:
      weather==='rain'?'У лукбуку поки немає образів для дощу чи сльоти з підтвердженим водозахистом взуття.':
      'Для цієї погоди поки немає перевірених образів.';
  });
  todayForm.addEventListener('change',()=>{
    if(!todayForm.elements.weather.value) {
      dailyLooks.replaceChildren();
      dailyStatus.textContent='';
    } else if(dailyLooks.childElementCount || dailyStatus.textContent) todayForm.requestSubmit();
  });

  function updateSearch() {
    const query=normalize(searchInput.value);
    const words=query.split(' ').filter(Boolean);
    results.replaceChildren();
    if(!words.length) {
      searchStatus.textContent='Спробуй назву речі, бренд або колір.';
      return;
    }
    let total=0;
    for(const [label,rows] of searchGroups) {
      const matches=rows.filter(row=>words.every(word=>row.index.includes(word)));
      if(!matches.length) continue;
      total+=matches.length;
      const rank=row=>row.name===query?3:row.name.startsWith(query)?2:words.every(word=>row.name.includes(word))?1:0;
      matches.sort((a,b)=>rank(b)-rank(a));
      const group=document.createElement('section');
      const name=document.createElement('h3');
      name.textContent=label;
      group.append(name);
      const list=document.createElement('ul');
      for(const row of matches.slice(0,5)) {
        const item=document.createElement('li');
        const link=document.createElement('a');
        link.href=row.href;
        link.textContent=row.title;
        item.append(link);
        list.append(item);
      }
      group.append(list);
      results.append(group);
    }
    searchStatus.textContent=total?`Знайдено: ${total}. До 5 збігів у кожному розділі.`:'Збігів немає. Спробуй коротший запит.';
  }
  function openSearch() {
    if(detail.open || search.open) return;
    search.showModal();
    searchInput.select();
    updateSearch();
  }

  for(const dialog of [detail,search]) {
    const isBackdrop=event=>{
      if(event.target!==dialog) return false;
      const {left,right,top,bottom}=dialog.getBoundingClientRect();
      return event.clientX<left || event.clientX>=right || event.clientY<top || event.clientY>=bottom;
    };
    let startedOutside=false;
    dialog.addEventListener('pointerdown',event=>{startedOutside=event.isPrimary&&event.button===0&&isBackdrop(event);});
    dialog.addEventListener('pointercancel',()=>{startedOutside=false;});
    dialog.addEventListener('close',()=>{startedOutside=false;});
    dialog.addEventListener('click',event=>{
      if(startedOutside&&isBackdrop(event)) dialog.close();
      startedOutside=false;
    });
  }
  searchInput.addEventListener('input',updateSearch);
  search.querySelector('[data-search-close]').addEventListener('click',()=>search.close());
  search.addEventListener('keydown',event=>{
    if(event.key==='Escape') {
      event.preventDefault();
      search.close();
    }
  });
  search.querySelector('form').addEventListener('submit',event=>{
    event.preventDefault();
    results.querySelector('a')?.click();
  });
  results.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(!link) return;
    search.close();
    if(link.hash===location.hash) navigate(true);
  });
  document.addEventListener('keydown',event=>{
    if((event.metaKey || event.ctrlKey) && event.key.toLowerCase()==='k') {
      event.preventDefault();
      openSearch();
    }
  });

  function applySwap(content,{piece,previous,condition,look}) {
    const grid=content.querySelector('.detail-piece-grid');
    const slot=previous?[...grid.children].find(button=>button.dataset.piece===previous):document.createElement('button');
    const item=document.getElementById(`piece-${piece}`)?.content;
    if(!slot || !item) return;
    const name=item.querySelector('h2').textContent;
    const original=slot.querySelector('span:last-child')?.textContent;
    const context=content.querySelector('.outfit-context');
    const note=document.createElement('p');
    note.textContent=`${original?`Варіант: ${name} замість «${original}».`:`Варіант із додатковою річчю «${name}».`}${condition?` ${condition}`:''}`;
    const source=document.createElement('button');
    source.type='button';
    source.dataset.look=look;
    source.className='original-look';
    source.textContent='Відкрити готовий образ';
    context.replaceChildren(note,source);
    content.querySelector('.outfit-alternatives')?.remove();
    content.querySelector('.outfit-actions')?.remove();
    slot.type='button';
    slot.dataset.piece=piece;
    slot.replaceChildren(item.querySelector('.piece-portrait').firstElementChild.cloneNode(true));
    const label=document.createElement('span');
    label.textContent=name;
    slot.append(label);
    if(!previous) grid.append(slot);
  }

  function showDetail({templateId,swap,scroll=0}) {
    const template = document.getElementById(templateId);
    if (!template) return;
    const content=template.content.cloneNode(true);
    if(swap) applySwap(content,swap);
    detailContent.replaceChildren(content);
    detailLocation.textContent=templateId.startsWith('piece-')?'Гардероб':'Образ';
    back.hidden = trail.length < 2;
    setVoteButtons();
    if (!detail.open) detail.showModal();
    else detailContent.querySelector('h2').focus({preventScroll:true});
    detail.scrollTop = scroll;
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if(button.hasAttribute('data-search-open')) openSearch();
    const { piece, look, vote, id } = button.dataset;
    if (piece || look) {
      if (!detail.open) opener = button;
      else if(trail.length) trail.at(-1).scroll=detail.scrollTop;
      const templateId = piece ? `piece-${piece}` : `outfit-${look}`;
      const swap=button.dataset.with?{piece:button.dataset.with,previous:button.dataset.replace,condition:button.dataset.condition,look}:null;
      const entry={templateId,swap};
      trail.push(entry);
      showDetail(entry);
    }
    if (vote) {
      if (feedback[id] === vote) delete feedback[id];
      else feedback[id] = vote;
      try { localStorage.setItem(storageKey, JSON.stringify(feedback)); } catch {}
      setVoteButtons();
      applyFilters(libraries.find(library=>!library.isCatalog));
    }
    if (button.hasAttribute('data-close')) detail.close();
    if (button.hasAttribute('data-back') && trail.length > 1) {
      trail.pop();
      showDetail(trail.at(-1));
    }
  });

  detail.addEventListener('close', () => {
    trail.length = 0;
    opener?.focus();
    opener = undefined;
  });
  setVoteButtons();
})();
