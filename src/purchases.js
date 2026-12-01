import { translator } from './language.js';

(() => {
  const language = document.documentElement.lang;
  const t = translator(language);
  const form=document.querySelector('#wish-filter');
  const controls=[...document.querySelectorAll('[data-purchase]')];
  const cards=[...document.querySelectorAll('[data-wish]')];
  const lookbookLists=[...document.querySelectorAll('[data-lookbook-list]')];
  const finished=new Set(['owned','purchased','rejected']);
  const settings=document.getElementById('purchase-settings').dataset;
  const states=JSON.parse(settings.states);
  const ids=new Set(controls.map(control=>control.dataset.purchase));
  const key='effortless-edit-v1-purchases';
  const list=document.getElementById('purchase-list');
  const message=document.getElementById('purchase-message');
  const empty=document.getElementById('wish-empty');
  const normalize=value=>value.toLocaleLowerCase(language).replace(/[’'ʼ`]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const indices=new Map(cards.map(card=>[card,normalize(card.dataset.search)]));
  const initial=JSON.parse(settings.value);
  let state={budgetEUR:null,records:{}};

  function merge(data, allowBudget=true) {
    if (!data || typeof data!=='object' || Array.isArray(data) || !data.records || typeof data.records!=='object') {
      throw Error(t('This file does not contain a shopping log.', 'Файл не містить журналу покупок.'));
    }
    if (allowBudget && (data.budgetEUR===null || Number.isFinite(data.budgetEUR) && data.budgetEUR>=0)) {
      state.budgetEUR=data.budgetEUR;
    }
    for (const [id,record] of Object.entries(data.records)) {
      if (!ids.has(id) || !record || record.stage!=='' && !Object.hasOwn(states,record.stage) || !Number.isFinite(Date.parse(record.updatedAt))) continue;
      const stored=state.records[id];
      if (!stored || Date.parse(record.updatedAt)>=Date.parse(stored.updatedAt)) {
        state.records[id]={stage:record.stage,updatedAt:record.updatedAt};
      }
    }
  }
  merge(initial);
  try { const saved=localStorage.getItem(key); if (saved) merge(JSON.parse(saved)); } catch {}

  function save() {
    try { localStorage.setItem(key,JSON.stringify(state)); }
    catch { message.textContent=t('Browser storage is unavailable. Download the JSON file to save your statuses.', 'Збереження в браузері недоступне. Завантаж JSON, щоб зберегти позначки.'); }
  }
  function filter() {
    const { search,season,category,tier,status,stage,budget,unknown }=Object.fromEntries(new FormData(form));
    const words=normalize(search).split(' ').filter(Boolean);
    let count=0;
    for(const card of cards) {
      const d=card.dataset;
      const known=d.eur!=='';
      const fitsBudget=known ? budget==='' || Number(d.eur)<=Number(budget) : Boolean(unknown);
      const show=words.every(word=>indices.get(card).includes(word))&&(!season||d.season.split(' ').includes(season))&&(!category||d.category===category)&&
        (!tier||d.tier===tier)&&(!status||d.status===status)&&(!stage||state.records[d.wish]?.stage===stage)&&fitsBudget;
      card.hidden=!show;
      if(show) count++;
    }
    for(const tier of document.querySelectorAll('[data-wish-tier]')) {
      const tierCards=[...tier.querySelectorAll('[data-wish]')];
      tier.hidden=tierCards.length>0&&tierCards.every(card=>card.hidden);
    }
    form.querySelector('output').value=`${t('Found', 'Знайдено')}: ${count}`;
    empty.hidden=count!==0;
  }
  function refresh() {
    list.replaceChildren();
    for(const control of controls) {
      const {purchase:id}=control.dataset;
      const stage=state.records[id]?.stage??'';
      control.value=stage;
      if(!stage) continue;
      const row=document.createElement('li');
      const link=document.createElement('a');
      link.href=`#wish-${id}`;
      link.textContent=document.getElementById(`wish-${id}`).querySelector('h3').textContent;
      row.append(link,` · ${states[stage]}`);
      list.append(row);
    }
    if(!list.childElementCount) {
      const row=document.createElement('li');
      row.textContent=t('No statuses yet.', 'Позначок іще немає.');
      list.append(row);
    }
    for(const shortlist of lookbookLists) {
      const rows=[...shortlist.querySelectorAll('[data-lookbook-pick]')];
      for(const row of rows) row.hidden=finished.has(state.records[row.dataset.lookbookPick]?.stage);
      for(const group of shortlist.querySelectorAll('[data-lookbook-group]')) group.hidden=!group.querySelector('[data-lookbook-pick]:not([hidden])');
      shortlist.querySelector('[data-lookbook-empty]').hidden=rows.some(row=>!row.hidden);
    }
    form.elements.budget.value=state.budgetEUR??'';
    filter();
  }
  form.addEventListener('submit',event=>event.preventDefault());
  function updateFilters() {
    const value=form.elements.budget;
    state.budgetEUR=value.validity.valid&&value.value!==''?value.valueAsNumber:null;
    save();
    filter();
  }
  form.addEventListener('input',updateFilters);
  form.addEventListener('reset',event=>{if(!event.defaultPrevented) queueMicrotask(()=>{if(!event.defaultPrevented) updateFilters();});});
  for(const control of controls) control.addEventListener('change',()=>{
    state.records[control.dataset.purchase]={stage:control.value,updatedAt:new Date().toISOString()};
    save();
    refresh();
  });
  document.getElementById('purchase-export').addEventListener('click',()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)+'\n'],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='effortless-purchases.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  document.getElementById('purchase-import').addEventListener('change',async event=>{
    const input=event.target;
    const file=input.files[0];
    if(!file) return;
    try {
      if(file.size>1000000) throw Error(t('The file is too large.', 'Файл завеликий.'));
      merge(JSON.parse(await file.text()));
      message.textContent=t('Statuses imported.', 'Позначки імпортовано.');
      save();
      refresh();
    } catch { message.textContent=t('Could not import shopping statuses from the JSON file.', 'Не вдалося імпортувати JSON із позначками.'); }
    input.value='';
  });
  function revealAnchor() {
    const target=document.getElementById(location.hash.slice(1));
    if(target?.matches('[data-wish][hidden], [data-wish-tier][hidden]')) {
      for(const control of form.elements) {
        if(control instanceof HTMLSelectElement || control.type==='search' || control.type==='number') control.value='';
        if(control.name==='unknown') control.checked=true;
      }
      filter();
    }
    if(target?.matches('[data-wish]')) (target.querySelector('.wish-offers')??target.querySelector('.wish-notes'))?.setAttribute('open','');
  }
  window.addEventListener('hashchange',revealAnchor);
  refresh();
  revealAnchor();
})();
