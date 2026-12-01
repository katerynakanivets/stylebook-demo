import { pinLabel, pinterestViews } from './pinterest-views.mjs';
import { winterViews } from './winter-views.mjs';
import { seasonalViews } from './seasonal-views.mjs';
import { modelLabels } from './model.mjs';
import { translator } from './language.js';
import { dailyLabels,dailySelections,looksWithPiece } from './outfit-picks.mjs';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function createViews(language = 'en') {
  const t = translator(language);
  const { colors, groups, occasions, seasons, styles } = modelLabels(t);
  const { dailyOccasions, dailyWeather } = dailyLabels(t);

  const num = i => String(i).padStart(2,'0');
  const wrap = (items, size) => Array.from({length:Math.ceil(items.length/size)}, (_,i)=>items.slice(i*size,(i+1)*size));
  const printList = (items, sep = ' · ') => items.map(esc).join(sep);
  const itemTitle = p => p.review?.title ?? p.name;
  const materialLabel={cotton:t('cotton', 'бавовна'),polyester:t('polyester', 'поліестер'),nylon:t('nylon', 'нейлон'),denim:t('denim', 'денім'),wool:t('wool', 'вовна'),silk:t('silk', 'шовк'),linen:t('linen', 'льон'),spandex:t('elastane', 'еластан'),acrylic:t('acrylic', 'акрил'),rayon:t('viscose', 'віскоза'),cashmere:t('cashmere', 'кашемір'),leather:t('leather', 'шкіра'),suede:t('suede', 'замша'),metal:t('metal', 'метал'),other:t('other', 'інший')};
  const seasonText = (values, fallback=t('No season listed in Fits', 'Без сезонної позначки Fits')) => values?.length ? values.map(s=>seasons[s]).join(' · ') : fallback;
  const source = path => '../' + path.split('/').map(encodeURIComponent).join('/');
  const pic = (p, className='', lazy=false) => p.image
    ? `<img class="${className}" src="${source(p.image)}" alt="${esc(itemTitle(p))}" draggable="false"${lazy?' loading="lazy" decoding="async"':''}>`
    : `<span class="missing ${className}">${t('Image unavailable', 'Зображення відсутнє')}</span>`;
  const detailBtn = (id, label, kind='piece') => `<button type="button" data-${kind}="${esc(id)}">${esc(label)}</button>`;
  const swatches = tones => `<span class="swatches">${tones.map(([label,hex]) =>
    `<span title="${esc(label)}" aria-label="${esc(label)}" style="--swatch:${esc(hex)}"></span>`).join('')}</span>`;
  const entries = rows => `<div class="entries">${rows.map(([title,body]) =>
    `<div><h3>${esc(title)}</h3><p>${esc(body)}</p></div>`).join('')}</div>`;
  const showcase = (ids, book) => `<div class="showcase">${ids.map(id=>{
    const item = book.itemById.get(id);
    return `<figure>${pic(item)}<figcaption>${esc(itemTitle(item))}</figcaption></figure>`;
  }).join('')}</div>`;
  const heading = (label,title,intro='') => `<header class="section-head">${label?`<span class="eyebrow">${esc(label)}</span>`:''}
    <h2>${esc(title)}</h2>${intro ? `<p>${esc(intro)}</p>` : ''}</header>`;
  const section = (id,type,html) => ({id,type,html});

  function feature(board, book) {
    return section(board.id,'feature',`${heading(board.label,board.title,board.intro)}
    <div class="feature-body">${entries(board.entries)}${showcase(board.pieces,book)}</div>`);
  }

  function cover(book) {
    const { profile, pieces, outfits } = book;
    return section('cover','cover',`<div class="cover-copy"><p class="eyebrow">${esc(profile.edition)}</p>
      <h1>The<br>Effortless<br><em>Edit</em></h1><p class="cover-sub">${esc(profile.subtitle)}</p>
      <p class="cover-lead">${esc(profile.lead)}</p>
      <p class="cover-name">${esc(profile.name)} <span>${esc(profile.measures)}</span></p></div>
      <div class="cover-art">${profile.coverPieces.map((id,i)=>pic(book.itemById.get(id),`cover-piece cover-piece-${i+1}`)).join('')}</div>
      <div class="cover-counts"><b>${pieces.length}</b> ${t('pieces', 'речей')} <span></span><b>${outfits.length}</b> ${t('outfits', 'образів')}</div>`);
  }

  function palettePage({palette}) {
    const stripes = options => `<div class="color-stripes">${options.map(key=>{
      const [label,hex]=palette.tones[key];
      return `<div><i style="--swatch:${hex}"></i><small>${esc(label)}</small></div>`;
    }).join('')}</div>`;
    return section('palette','palette',`${heading(t('Wardrobe palette', 'Палітра гардероба'),t('Chocolate, denim, and accents', 'Шоколад, денім і акценти'),t('Neutrals tie denim, knits, and leather together. Repeat an accent color in a small accessory.', 'Нейтральні кольори з’єднують денім, трикотаж і шкіру. Акцент можна повторити в одній невеликій деталі.'))}
      <h3>${t('Neutrals', 'Нейтральні')}</h3>${stripes(palette.neutrals)}<h3>${t('Accents', 'Акценти')}</h3>${stripes(palette.accents)}
      <div class="pairings">${palette.combinations.map(tones=>`<div>${swatches(tones.map(t=>palette.tones[t]))}<p>${printList(tones.map(t=>palette.tones[t][0]),' + ')}</p></div>`).join('')}</div>`);
  }

  function moods(book) {
    return section('moodboards','mood',`${heading(t('Sources', 'Джерела'),t('Moodboards', 'Мудборди'))}
      <div class="mood-pair">${book.moodboards.map(mood=>`<article>
        <h3>${esc(mood.title)}</h3>
        ${mood.images.length ? `<div class="mood-images">${mood.images.slice(0,6).map((path,i)=>`<img alt="${esc(mood.title)} · ${t('reference', 'референс')} ${i+1}" src="${source(path)}">`).join('')}</div>` : `<p class="mood-status">${esc(mood.note)}</p><p>${esc(mood.direction)}</p>`}
        <a href="${esc(mood.url)}" rel="noreferrer">${esc(mood.title)} · ${t('source', 'джерело')} ↗</a>
      </article>`).join('')}</div>`);
  }

  function counts(items,key) {
    return items.reduce((acc,item)=>{
      for (const entry of new Set([item[key]].flat().filter(Boolean))) acc[entry]=(acc[entry]??0)+1;
      return acc;
    },{});
  }
  function analysis(book) {
    const {pieces, wardrobe, outfits}=book;
    const cats=counts(pieces,'group'), hues=counts(pieces,'colors'), classes=counts(pieces.map(p=>p.review),'classification');
    const chart = (values, names, shades={}) => {
      const entries = Object.entries(values);
      const max = Math.max(1,...entries.map(([,n])=>n));
      return `<div class="bar-chart">${entries.map(([key,n])=>
        `<div><span>${esc(names[key]??key)}</span><i style="--width:${n/max*100}%;--shade:${shades[key]??'#826554'}"></i><b>${n}</b></div>`).join('')}</div>`;
    };
    const byHue=Object.fromEntries(Object.entries(hues).sort((a,b)=>b[1]-a[1]).slice(0,12));
    const used=new Set(outfits.flatMap(o=>o.pieceIds));
    const numberOf=name=>cats[name]??0;
    const titles = {
      tees:`${numberOf('tee')} ${t('T-shirts', 'футболок')}`,
      blazersAndBags:`${numberOf('blazer')} ${t('blazers', 'жакети')} · ${numberOf('bag')} ${t('bags', 'сумок')}`,
      outfitCoverage:`${used.size} ${t('pieces in new outfits', 'речей у нових образах')}`
    };
    const cards = (book.profile.auditFindings ?? []).map(({key,title,body})=>[title ?? titles[key],body]);
    return [
      section('overview','overview',`${heading(t('Audit', 'Аудит'),t('Wardrobe overview', 'Карта гардероба'),`${t('Fits snapshot from', 'Знімок Fits від')} ${wardrobe.exportedOn}. ${t('Colors are counted by tag. One piece can have several colors.', 'Колір підраховано за мітками, тому одна річ може мати кілька кольорів.')}`)}
      <div class="metric-strip">${Object.entries(styles).map(([key,label])=>`<div><b>${classes[key]??0}</b><span>${esc(label)}</span></div>`).join('')}</div>
      <div class="chart-pair"><section><h3>${t('Categories', 'Категорії')}</h3>${chart(Object.fromEntries(Object.keys(groups).map(k=>[k,numberOf(k)])),groups)}</section>
      <section><h3>${t('Most common colors', 'Найпоширеніші кольори')}</h3>${chart(byHue,Object.fromEntries(Object.entries(colors).map(([k,[label]])=>[k,label])),Object.fromEntries(Object.entries(colors).map(([k,[,hex]])=>[k,hex])))}</section></div>`),
      section('findings','findings',`${heading(t('Audit', 'Аудит'),t('What works together', 'Що працює в комбінаціях'),t('Start with denim, a structured bag, and comfortable shoes. Change one layer’s color or texture.', 'Почни з деніму, чіткої сумки й комфортної пари. Змінюй колір або фактуру в одному шарі.'))}
      ${entries(cards)}<p class="small">${t('“Try on and review” means checking fit, comfort, and how the piece works alongside similar items.', '«Приміряти й оцінити» означає звірити посадку, комфорт і роль речі серед схожих придбань.')}</p>`)
    ];
  }
  const pieceSearch = p => [itemTitle(p),p.name,p.brand,p.pieceId,groups[p.group],...(p.colors??[]).map(c=>colors[c]?.[0]??c),...(p.materials??[]).map(c=>materialLabel[c]??c)].filter(Boolean).join(' ');
  function catalog(p, multi=false, online=false) {
    return `<article class="item-card"${online?` id="garment-${p.pieceId}" data-search="${esc(pieceSearch(p))}"`:''} data-catalog-item data-group="${p.group}" data-season="${esc(p.review.seasons?.join(' ')??'')}" data-class="${p.review.classification}">
      <button class="item-media" type="button" data-piece="${p.pieceId}" aria-label="${t('Open', 'Відкрити')}: ${esc(itemTitle(p))}">${pic(p,'',online)}${online?`<span class="item-title">${esc(itemTitle(p))}</span>`:''}</button>
      <div class="item-caption">${online?'':`<strong>${esc(itemTitle(p))}</strong>`}<span>${esc(p.brand??'')}${p.brand&&multi?' · ':''}${multi?esc(groups[p.group]):''}</span>
      <small class="class-${p.review.classification.toLowerCase()}">${esc(styles[p.review.classification])}</small></div></article>`;
  }

  const roles = ['outer','top','layer','bottom','foot','bag','acc'];
  function flatlay(items,lazy=false) {
    const lanes = Object.fromEntries(roles.map(r=>[r,[]]));
    for (const p of items) {
      const lane = p.slot==='outerwear' || p.group==='blazer' ? 'outer' : p.slot==='fullBody' || p.slot==='bottom' ? 'bottom' :
        p.slot==='footwear' ? 'foot' : p.slot==='bag' ? 'bag' : p.slot==='top' ? 'top' : 'acc';
      lanes[lane].push(p);
    }
    if (!lanes.outer.length && lanes.top.length > 1) lanes.layer.push(lanes.top.pop());
    const dress = items.some(p=>p.slot==='fullBody');
    return `<div class="flatlay ${dress?'with-dress':''} ${lanes.outer.length?'with-outer':''} ${lanes.top.length>1?'with-layers':''}">
      ${roles.map(role=>`<div class="flat-${role}">${lanes[role].map(p=>pic(p,'',lazy)).join('')}</div>`).join('')}
    </div>`;
  }
  const sideSeason = a => a.seasons ? ` · ${seasonText(a.seasons).toLocaleLowerCase(language)}` : '';
  const altText = (o,book) => (o.alternatives??[]).map(a=>itemTitle(book.itemById.get(a.pieceId))+sideSeason(a)+(a.conditions?' · '+a.conditions:'')).join(', ');

  function outfitCard(o,book, print=false) {
    const pin=o.pinterestRef&&book.pinterest.byId.get(o.pinterestRef.pinId);
    const attribution=pin?`<a href="${print?esc(pin.sourceUrl):`#pin-${pin.id}`}" ${print?'rel="noopener noreferrer"':''}>${esc(pinLabel(book,o.pinterestRef,t))}</a>`:'';
    const items=o.pieceIds.map(id=>book.itemById.get(id));
    if(!print) return `<article class="outfit-card" data-outfit-card data-group="${o.group}" data-season="${o.seasons.join(' ')}" data-outfit-id="${o.id}"
      data-search="${esc([o.id,o.name,o.occasion,o.weather,occasions[o.group],seasonText(o.seasons),...items.map(pieceSearch)].join(' '))}">
      <button class="outfit-open" type="button" data-look="${o.id}" aria-label="${t('Open outfit', 'Відкрити образ')} ${esc(o.name)}">${flatlay(items,true)}
        <span class="outfit-title">${esc(o.name)} <span aria-hidden="true">→</span></span></button>
      <div class="outfit-caption"><p class="occasion">${esc(occasions[o.group])} · ${esc(seasonText(o.seasons))}</p>
        <div class="outfit-actions">${swatches(o.tones.map(t=>book.palette.tones[t]))}
        <button type="button" data-vote="like" data-id="${o.id}" aria-pressed="false" aria-label="${t('Like', 'Подобається')}">♡</button>
        <button type="button" data-vote="dislike" data-id="${o.id}" aria-pressed="false" aria-label="${t('Not for me', 'Не підходить')}">×</button></div></div></article>`;
    return `<article class="outfit-card" ${print?`id="look-${o.id}"`: ''} data-outfit-card data-group="${o.group}" data-season="${o.seasons.join(' ')}" data-outfit-id="${o.id}">
      ${flatlay(items)}
      <div class="outfit-caption"><div class="outfit-meta"><span>${o.id} · ${esc(seasonText(o.seasons))}</span>
      ${swatches(o.tones.map(t=>book.palette.tones[t]))}</div>
      <h3>${esc(o.name)}</h3><p class="occasion">${esc(o.occasion)}${o.weather?` · ${esc(o.weather)}`: ''}${attribution?` · ${attribution}`: ''}</p><p>${esc(o.instructions)}</p>
      ${altText(o,book)?`<p class="alt">${t('Alternative', 'Заміна')} · ${esc(altText(o,book))}</p>`:''}
      <div class="outfit-actions"><button type="button" data-look="${o.id}">${t('Outfit pieces', 'Речі образу')}</button>
      <button type="button" data-vote="like" data-id="${o.id}" aria-pressed="false" aria-label="${t('Like', 'Подобається')}">♡</button>
      <button type="button" data-vote="dislike" data-id="${o.id}" aria-pressed="false" aria-label="${t('Not for me', 'Не підходить')}">×</button></div></div></article>`;
  }

  function history(book) {
    const { savedOutfits, lists }=book.wardrobe;
    return section('fits-history','history',`${heading(t('Saved in Fits', 'Збережено у Fits'),t('Notes from past outfits', 'Підказки з попередніх образів'),`${savedOutfits.length} ${t('saved outfits', 'збережених образів')} · ${lists.length} ${t('collections. The labels reflect earlier feedback.', 'колекції. Позначки нижче відтворюють наданий відгук.')}`)}
      <div class="history-grid">${savedOutfits.filter(o=>book.feedback[o.outfitId]).reverse().map(o=>{
        const [status,note]=book.feedback[o.outfitId];
        return `<div><span class="eyebrow">${status==='liked'?t('Liked', 'Сподобалося'):t('Needs changes', 'Потребує змін')}</span><h3>${esc(o.name)}</h3><p>${esc(note)}</p></div>`;
      }).join('')}</div>
      <p class="small">${printList(lists.map(l=>`${l.name} · ${l.pieceIds.length+l.outfitIds.length}`))}</p>`);
  }

  function printSections(book, extension, pinterest, winter) {
    const {pieces,outfits,profile}=book;
    const cards = wrap(Object.keys(groups).flatMap(key=>pieces.filter(p=>p.group===key)),15);
    const core = profile.corePieces.map(id=>book.itemById.get(id));
    return [cover(book),...profile.boards.slice(0,4).map(b=>feature(b,book)),palettePage(book),moods(book),pinterest.print,
      ...analysis(book),history(book),winter.print,
      section('core','catalog',`${heading(t('Wardrobe', 'Гардероб'),t('Key pieces', 'Опорні речі'),t('Start with these pieces when trying outfits. See the catalog for the full classification.', 'Візуальні опори для першої примірки. Повна класифікація є в каталозі.'))}${`<div class="catalog-grid">${core.map(p=>catalog(p)).join('')}</div>`}`),
      ...cards.map((rows,i)=>{
        const labels=[...new Set(rows.map(p=>groups[p.group]))];
        return section(`catalog-${i}`,'catalog',`${heading(t('Catalog', 'Каталог'),labels.length===1?labels[0]:`${t('Wardrobe', 'Гардероб')} · ${num(i+1)}`,labels.length===1?'':labels.join(' · '))}
          <div class="catalog-grid">${rows.map(p=>catalog(p,labels.length>1)).join('')}</div>`);
      }),
      ...Object.entries(occasions).flatMap(([key,label])=>wrap(outfits.filter(o=>o.group===key&&!o.sourceFormulaId),2).map(pair=>section(`board-${pair[0].id}`,'looks',
        `${heading(t('Outfits', 'Образи'),label)}<div class="outfit-grid">${pair.map(o=>outfitCard(o,book,true)).join('')}</div>`))),
      feature(profile.boards[4],book),...extension.slides,feature(profile.boards[5],book)];
  }

  const options = (data,label) => `<option value="">${esc(label)}</option>${Object.entries(data).map(([key,value])=>`<option value="${esc(key)}">${esc(value)}</option>`).join('')}`;
  function toolbars() {
    const search=(placeholder)=>`<label class="filter-search"><span class="sr-only">${t('Search', 'Пошук')}</span><input type="search" name="search" placeholder="${placeholder}"></label>`;
    const footer=`<button class="clear-filters" type="reset">${t('Reset', 'Скинути')}</button><output aria-live="polite"></output>`;
    return {
      catalog:`<form class="toolbar" aria-label="${t('Wardrobe filters', 'Фільтри гардероба')}" data-filters="catalog">
        ${search(t('Garment, brand, or color', 'Річ, бренд або колір'))}
        <label>${t('Category', 'Категорія')}<select name="group">${options(groups,t('All categories', 'Усі категорії'))}</select></label>
        <label>${t('Season', 'Сезон')}<select name="season">${options(seasons,t('All seasons', 'Усі сезони'))}</select></label>
        <label>${t('Classification', 'Оцінка')}<select name="class">${options(styles,t('All classifications', 'Усі оцінки'))}</select></label>
        ${footer}</form>`,
      outfits:`<form class="toolbar" aria-label="${t('Outfit filters', 'Фільтри образів')}" data-filters="outfits">
        ${search(t('Outfit name or piece', 'Назва образу або річ у ньому'))}
        <label>${t('Collection', 'Добірка')}<select name="group">${options(occasions,t('All collections', 'Усі добірки'))}</select></label>
        <label>${t('Season', 'Сезон')}<select name="season">${options(seasons,t('All seasons', 'Усі сезони'))}</select></label>
        <label>${t('Rating', 'Відгук')}<select name="rating">${options({like:t('Like', 'Подобається'),dislike:t('Not for me', 'Не підходить'),none:t('Unrated', 'Без оцінки')},t('All ratings', 'Усі відгуки'))}</select></label>
        ${footer}</form>`
    };
  }

  const fitLabel={oversized:t('oversized', 'оверсайз'),relaxed:t('relaxed', 'вільна'),regular:t('regular', 'стандартна'),slim:t('slim', 'прилегла'),tailored:t('tailored', 'структурована'),cropped:t('cropped', 'укорочена')};
  function miniLook(book,outfit,pieceIds,{replacement,with:withPiece,seasonOverlap,condition}={}) {
    const variant=withPiece?` data-with="${esc(withPiece)}" data-replace="${esc(replacement??'')}" data-condition="${esc(condition??'')}"`:'';
    return `<article class="mini-look"><button type="button" data-look="${esc(outfit.id)}"${variant} aria-label="${esc(`${outfit.id} · ${outfit.name}${withPiece?t(' · variation', ' · варіант'):''}`)}">
      ${flatlay(pieceIds.map(id=>book.itemById.get(id)),true)}<span class="mini-look-title">${esc(outfit.name)} <span aria-hidden="true">→</span></span></button>
      <div class="mini-look-copy"><p>${esc(outfit.occasion)}</p><p class="look-season small">${withPiece?`<span class="variant-label">${t('Variation', 'Варіант')}</span>`:''}${esc(seasonText(seasonOverlap?.length?seasonOverlap:outfit.seasons))}</p></div></article>`;
  }

  function details(book, extension) {
    const byPiece = new Map();
    for (const o of book.outfits) for(const id of o.pieceIds) {
      if(!byPiece.has(id)) byPiece.set(id,[]);
      byPiece.get(id).push(o);
    }
    return book.pieces.map(p=>{
      const picks=looksWithPiece(book,p);
      const other=(byPiece.get(p.pieceId)??[]).filter(outfit=>!picks.some(row=>row.outfit.id===outfit.id));
      return `<template id="piece-${p.pieceId}"><div class="piece-detail">
      <div class="piece-profile"><figure class="piece-portrait">${pic(p)}</figure><div class="piece-intro">
      <p class="eyebrow">${printList([p.brand,groups[p.group]].filter(Boolean))}</p><h2 id="detail-title" tabindex="-1">${esc(itemTitle(p))}</h2>
      <p>${esc(p.review.notes)}</p>${p.note?`<p class="small">${esc(p.note)}</p>`:''}</div>
      <details class="piece-more day-detail"><summary>${t('Piece details and styling', 'Деталі речі й поєднання')}</summary>
      <p class="small">${esc(styles[p.review.classification])}</p>
      ${p.review.pinterestRefs?.length?`<p class="small">${p.review.pinterestRefs.map(ref=>`<a href="${esc(book.pinterest.byId.get(ref.pinId).sourceUrl)}" rel="noopener noreferrer" target="_blank">${esc(pinLabel(book,ref,t))}</a>`).join(' · ')}</p>`:''}
      <dl><dt>Fits ID</dt><dd>${esc(p.pieceId)}</dd><dt>${t('Seasons', 'Сезони')}</dt><dd>${esc(seasonText(p.review.seasons))}${p.seasons?.length?'':t(' · stylist’s assessment', ' · стилістична оцінка')}</dd>
      <dt>${t('Colors', 'Кольори')}</dt><dd>${p.colors?.length?printList(p.colors.map(c=>colors[c]?.[0]??c)):'—'}</dd>
      <dt>${t('Materials', 'Матеріали')}</dt><dd>${p.materials?.length?printList(p.materials.map(c=>materialLabel[c]??c)):'—'}</dd>
      ${p.fit?`<dt>${t('Fit', 'Посадка')}</dt><dd>${esc(fitLabel[p.fit]??p.fit)}</dd>`:''}<dt>${t('Warmth / formality', 'Тепло / формальність')}</dt><dd>${esc(p.warmth??'—')} / ${esc(p.formality??'—')} ${t('out of 5', 'з 5')}</dd></dl>
      <h3>${t('Try with', 'Спробувати з')}</h3><div class="detail-links">${p.review.partners.map(id=>detailBtn(id,itemTitle(book.itemById.get(id)))).join('')}</div>
      </details></div><section class="piece-looks"><h3>${picks.length===5?t('5 outfits with this piece', '5 образів із цією річчю'):t('Outfits with this piece', 'Образи із цією річчю')}</h3>
      ${picks.length?`<div class="mini-look-grid" data-count="${picks.length}">${picks.map(row=>miniLook(book,row.outfit,row.pieceIds,row)).join('')}</div>`:
        `<p class="small">${t('The lookbook has no outfits or compatible swaps for this piece yet.', 'Готових образів або сумісних замін для цієї речі у лукбуку поки немає.')}</p>`}
      ${other.length?`<details class="day-detail"><summary>${t('Other ready-to-wear outfits', 'Інші готові образи')}</summary><div class="detail-links">${other.map(o=>detailBtn(o.id,`${o.id} · ${o.name}`,'look')).join('')}</div></details>`:''}
      </section></div></template>`;
    }).join('')+book.outfits.map(o=>`<template id="outfit-${o.id}"><div class="look-detail">
      <p class="eyebrow">${o.id} · ${esc(occasions[o.group])} · ${esc(seasonText(o.seasons))}</p><h2 id="detail-title" tabindex="-1">${esc(o.name)}</h2>
      <div class="outfit-context">
      ${o.sourceFormulaId?`<p class="small">${esc(extension.source(extension.formulasById.get(o.sourceFormulaId)))}</p><p>${esc(extension.formulasById.get(o.sourceFormulaId).adaptation)}</p>`:''}
      <p class="occasion">${esc(o.occasion)}${o.weather?` · ${esc(o.weather)}`:''}</p>
      ${o.pinterestRef?`<p class="small"><a href="#pin-${o.pinterestRef.pinId}">${esc(pinLabel(book,o.pinterestRef,t))} · ${t('lookbook breakdown', 'розбір у лукбуку')} ↗</a></p>`:''}
      <p>${esc(o.instructions)}</p>${swatches(o.tones.map(t=>book.palette.tones[t]))}</div>
      <div class="detail-piece-grid">${o.pieceIds.map(id=>{const p=book.itemById.get(id);return `<button type="button" data-piece="${p.pieceId}">${pic(p)}<span>${esc(itemTitle(p))}</span></button>`;}).join('')}</div>
      ${o.alternatives?.length?`<div class="outfit-alternatives"><h3>${t('Alternative', 'Заміна')}</h3><div class="detail-links">${o.alternatives.map(a=>detailBtn(a.pieceId,itemTitle(book.itemById.get(a.pieceId))+sideSeason(a)+(a.conditions?' · '+a.conditions:''))).join('')}</div></div>`:''}
      <div class="outfit-actions"><button type="button" data-vote="like" data-id="${o.id}" aria-pressed="false">♡ ${t('Like', 'Подобається')}</button>
      <button type="button" data-vote="dislike" data-id="${o.id}" aria-pressed="false">× ${t('Not for me', 'Не підходить')}</button></div></div></template>`).join('');
  }

  function todaySection(book) {
    const select=(items)=>Object.entries(items).map(([value,label])=>`<option value="${value}">${esc(label)}</option>`).join('');
    const selections=dailySelections(book,t);
    const ids=new Set(Object.values(selections).flatMap(choices=>Object.values(choices).flatMap(rows=>rows.map(row=>row.id))));
    return `<section class="today-section" id="today" aria-labelledby="today-heading">
      <h2 id="today-heading">${t('What to wear today', 'Що вдягти сьогодні')}</h2>
      <form id="today-form"><label>${t('Occasion', 'Нагода')}<select name="occasion">${select(dailyOccasions)}</select></label>
      <label>${t('Weather', 'Погода')}<select name="weather" required><option value="">${t('Choose the weather', 'Обери погоду')}</option>${select(dailyWeather)}</select></label>
      <button type="submit">${t('Find outfits', 'Підібрати образи')}</button></form>
      <p class="today-status" role="status"></p><div class="mini-look-grid" id="today-looks"></div>
      <template id="today-selections" data-value="${esc(JSON.stringify(selections))}"></template>
      ${[...ids].map(id=>{const outfit=book.outfitById.get(id);return `<template id="today-${esc(id)}">${miniLook(book,outfit,outfit.pieceIds)}</template>`;}).join('')}</section>`;
  }

  function renderBook(book, print=false) {
    const extension=seasonalViews(book,{esc,heading,section,wrap,pic,itemTitle,swatches,flatlay,outfitCard,options,detailBtn,t,groups,seasons,language});
    const pinterest=pinterestViews(book,{esc,section,heading,source,swatches,detailBtn,itemTitle,t,language});
    const winter=winterViews(book,{esc,section,heading,pic,itemTitle,detailBtn,t});
    const slides=printSections(book,extension,pinterest,winter);
    const layout=(s,i)=>`<section class="sheet ${s.type}" id="${s.id}"><div class="sheet-body">${s.html}</div>
      <footer class="page-foot"><span>The Effortless Edit</span><span>${num(i+1)} / ${num(slides.length)}</span></footer></section>`;
    const searchButton=`<button type="button" class="search-trigger" data-search-open aria-label="${t('Search the lookbook', 'Пошук по лукбуку')}" aria-keyshortcuts="Control+K Meta+K"><span class="search-icon" aria-hidden="true"></span><span>${t('Search', 'Пошук')}<span class="search-extra"> ${t('the lookbook', 'по лукбуку')}</span></span><kbd aria-hidden="true">⌘ K</kbd></button>`;
    const languageMenu=`<details class="language-menu">
      <summary aria-label="${t('Change language', 'Змінити мову')}" title="${t('Change language', 'Змінити мову')}"><span aria-hidden="true">☰</span></summary>
      <div class="language-options">
        <a href="./" lang="en" hreflang="en"${language==='en'?' aria-current="true"':''}>English</a>
        <a href="uk.html" lang="uk" hreflang="uk"${language==='uk'?' aria-current="true"':''}>Українська</a>
      </div>
    </details>`;
    const nav = `<header class="site-nav"><a href="#cover" class="nav-brand">The Effortless Edit<span>.</span></a>
      <nav aria-label="${t('Sections', 'Розділи')}"><a href="#wardrobe" data-nav="wardrobe">${t('Wardrobe', 'Гардероб')}</a><a href="#outfits" data-nav="outfits">${t('Outfits', 'Образи')}</a>
      <a href="#shopping-0" data-nav="shopping-0">${t('Shopping', 'Покупки')}</a><a href="#inspiration" data-nav="inspiration">${t('Inspiration', 'Натхнення')}</a></nav>
      <div class="header-actions">${searchButton}${languageMenu}</div></header>`;
    return `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <title>The Effortless Edit — Vol. 01</title><link rel="stylesheet" href="../src/style.css">
      ${print?'':'<link rel="stylesheet" href="../src/web.css"><script type="module" src="../src/app.js"></script><script type="module" src="../src/purchases.js"></script>'}</head><body class="${print?'print-book':'web-book'}">
      ${print?'':nav}<main id="main">${print?slides.map(layout).join(''):webScreens(book,slides,extension,pinterest,winter)}</main>
      ${print?'':`<dialog id="detail" aria-labelledby="detail-title"><div class="dialog-bar"><button type="button" data-back hidden>← ${t('Back', 'Назад')}</button>
        <span class="dialog-location" aria-hidden="true"></span><button type="button" data-close aria-label="${t('Close', 'Закрити')}" autofocus>×</button></div><div class="dialog-content"></div></dialog>
        <dialog id="site-search" aria-label="${t('Search the lookbook', 'Пошук по лукбуку')}"><form class="search-bar" method="dialog">
        <label><span class="search-icon" aria-hidden="true"></span><span class="sr-only">${t('Search the lookbook', 'Пошук по лукбуку')}</span><input type="search" placeholder="${t('Garment, outfit, shopping item, or brand', 'Річ, образ, покупка або бренд')}" autofocus autocomplete="off"></label>
        <button type="button" aria-label="${t('Close search', 'Закрити пошук')}" data-search-close>×</button></form><p class="search-status" aria-live="polite"></p><div class="search-results"></div></dialog>
        ${details(book,extension)}`}</body></html>`;
  }

  function webScreens(book,slides,extension,pinterest,winter) {
    const byId=new Map([...slides,...extension.online,pinterest.online,winter.online].map(s=>[s.id,s]));
    const screen=(id,nav,content)=>`<div id="${id}" data-screen="${nav}">${content}</div>`;
    const render=({id,type,html})=>`<section class="sheet ${type}" id="${id}"><div class="sheet-body">${html}</div></section>`;
    const links=items=>`<nav class="section-links" aria-label="${t('In this section', 'У цьому розділі')}">${items.map(([id,label])=>`<a href="#${id}">${label} <span aria-hidden="true">↗</span></a>`).join('')}</nav>`;
    const library=(id,html)=>screen(`${id}-view`,id,render({id,type:'interactive-library',html}));
    const bars=toolbars();
    const pageMore=`<p class="empty-state" data-empty hidden>${t('No matches. Try a different search or reset the filters.', 'Збігів немає. Спробуй інший запит або скинь фільтри.')}</p><button class="show-more" type="button" data-more hidden>${t('Show', 'Показати ще')}</button>`;
    const landing=`<section class="home-hero" id="cover">
      <div class="hero-copy"><p class="eyebrow">${t('Your personal lookbook', 'Твій персональний лукбук')}</p><h1>The Effortless <em>Edit</em></h1>
      <a class="hero-action" href="#today">${t('What to wear today', 'Що вдягти сьогодні')} <span aria-hidden="true">→</span></a></div>
      <div class="hero-art" aria-hidden="true">${book.profile.coverPieces.map((id,i)=>pic(book.itemById.get(id),`cover-piece cover-piece-${i+1}`)).join('')}</div>
      </section><nav class="home-destinations" aria-label="${t('Quick links', 'Швидкий доступ')}">${[
        ['wardrobe',t('Wardrobe', 'Гардероб'),`${t('Pieces', 'Речей')}: ${book.pieces.length}`,book.profile.corePieces[0]],
        ['outfits',t('Outfits', 'Образи'),`${t('Combinations', 'Комбінацій')}: ${book.outfits.length}`,book.profile.corePieces[4]],
        ['shopping-0',t('Shopping', 'Покупки'),t('Priorities and suggested items', 'Пріоритети й конкретні моделі'),book.profile.corePieces.find(id=>book.itemById.get(id)?.slot==='bag')]
      ].map(([id,title,note,piece])=>`<a href="#${id}"><span><strong>${title}</strong><small>${note}</small></span>${piece?`<span class="destination-art" aria-hidden="true">${pic(book.itemById.get(piece),'',true)}</span>`:''}<span class="destination-arrow" aria-hidden="true">↗</span></a>`).join('')}</nav>`;
    const inspirationLinks=[['capsules-0',t('Seasonal capsules', 'Сезонні капсули')],['pin-findings','Pinterest'],['lookbooks',t('Lookbook analysis', 'Аналіз лукбуків')],['recreated',t('Adapted outfits', 'Адаптовані образи')],
      ['palette',t('Palette', 'Палітра')],['formulas',t('Outfit formulas', 'Формули образів')],['profile',t('Style profile', 'Профіль стилю')],['overview',t('Wardrobe audit', 'Аудит гардероба')],['checklist',t('Checklist', 'Пам’ятка')]];
    const collections=(id,ids,nav='inspiration')=>screen(`${id}-view`,nav,
      `<div class="screen-back"><a href="#${nav}">← ${nav==='inspiration'?t('Inspiration', 'Натхнення'):nav==='shopping-0'?t('Shopping', 'Покупки'):t('Wardrobe', 'Гардероб')}</a></div>`+ids.map(key=>render(byId.get(key))).join(''));
    return screen('home-view','cover',landing+todaySection(book))+
      library('wardrobe',`${heading('',t('Wardrobe', 'Гардероб'))}${bars.catalog}<div class="catalog-grid">${Object.keys(groups).flatMap(key=>book.pieces.filter(p=>p.group===key)).map(p=>catalog(p,true,true)).join('')}</div>${pageMore}${links([['winter-stock',t('Winter wardrobe', 'Зимовий гардероб')],['overview',t('Wardrobe audit', 'Аудит гардероба')]])}`)+
      library('outfits',`${heading('',t('Outfits', 'Образи'))}<p class="today-entry"><a href="#today">${t('What to wear today', 'Що вдягти сьогодні')} ↗</a></p>${bars.outfits}<div class="outfit-grid">${book.outfits.map(o=>`<div class="outfit-anchor" id="look-${o.id}">${outfitCard(o,book)}</div>`).join('')}</div>${pageMore}`)+
      screen('shopping-view','shopping-0',render(byId.get('shopping-0')))+
      collections('tracker',['purchases'],'shopping-0')+collections('winter',['winter-stock'],'wardrobe')+
      screen('inspiration-view','inspiration',render(section('inspiration','inspiration',`${heading('',t('Inspiration', 'Натхнення'))}${links(inspirationLinks)}`)))+
      collections('capsules',['capsules-0'])+collections('pinterest',['pin-findings','moodboards'])+
      collections('references',['lookbooks'])+collections('adaptations',['recreated'])+collections('colors',['palette'])+
      collections('style-formulas',['formulas','season-formulas'])+collections('profile',['profile','shape','colour','dna'])+
      collections('audit',['overview','findings','fits-history','core'])+collections('mirror',['checklist']);
  }

  return { renderBook };
}
