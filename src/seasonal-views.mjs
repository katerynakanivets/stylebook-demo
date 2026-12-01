import { pinLabel } from './pinterest-views.mjs';
import { seasonalLabels } from './seasonal.mjs';

export function seasonalViews(book, ui) {
  const { esc, heading, section, wrap, pic, itemTitle, swatches, flatlay, outfitCard, options, detailBtn, t, groups, seasons, language } = ui;
  const { capsuleStates, matchLabels, purchaseStates, statuses, tiers } = seasonalLabels(t);
  const { lookbooks, inventory, referenceItems, matches, capsules, formulas, purchases, localPieces }=book.seasonal;
  const byId=(rows, id)=>new Map(rows.map(row=>[row[id??'id'],row]));
  const books=byId(lookbooks), refs=byId(referenceItems), comparisons=byId(matches,'itemId'), candidates=byId(book.shopping), formulasById=byId(formulas);
  const item=id=>book.itemById.get(id);
  const importedPurchaseByCandidate=new Map(localPieces.map(piece=>[piece.candidateId,item(piece.fitsId??piece.pieceId)]));
  const coveredStatuses=new Set(['ALREADY_OWNED','ALTERNATIVE_OWNED','SKIP']);
  const completedStages=new Set(['owned','purchased','rejected']);
  const winterBookId=lookbooks.find(b=>b.season==='winter')?.id;
  const bookShoppingId=b=>b.id===winterBookId?'winter-shopping':`lookbook-shopping-${b.id}`;
  const shoppingByBook=new Map(lookbooks.map(b=>[b.id,book.shopping.filter(row=>row.tier!=='skip'&&
    !coveredStatuses.has(row.status)&&!importedPurchaseByCandidate.get(row.id)&&row.referenceItemIds.some(id=>
      refs.get(id)?.source.bookId===b.id&&comparisons.get(id)?.match!=='exact'))]));
  const text=value=>esc(value);
  const source=({bookId,page})=>`${books.get(bookId)?.title ?? t('Lookbook', 'Лукбук')} · ${t('p.', 'с.')} ${page}`;
  const list = values => values.map(text).join(' · ');
  const tones = values=>swatches(values.map(t=>book.palette.tones[t]));
  const garmentLinks = ids => `<div class="detail-links">${ids.map(id=>detailBtn(id,itemTitle(item(id)))).join('')}</div>`;
  const lookLinks = ids=>`<p class="capsule-looks">${ids.map(id=>`<a href="#look-${id}">${id} · ${text(book.outfitById.get(id).name)}</a>`).join('')}</p>`;
  const photos = (ids, showIds=false, lazy=showIds) => `<div class="capsule-pieces">${ids.map(id=>`<figure>${pic(item(id),'',lazy)}<figcaption>${text(itemTitle(item(id)))}${showIds?`<small>${text(id)}</small>`:''}</figcaption></figure>`).join('')}</div>`;
  const range = ([start,end])=>start===end?String(start):`${start}–${end}`;
  const productHref = raw => {
    const url=new URL(raw);
    if (!['http:','https:'].includes(url.protocol)) return '#';
    for(const key of [...url.searchParams.keys()]) {
      if (/^(utm_|fbclid$|gclid$|gbraid$|gad_)/i.test(key)) url.searchParams.delete(key);
    }
    return esc(url.href);
  };
  const number=new Intl.NumberFormat(language,{maximumFractionDigits:2});
  const marketName={ES:t('Spain', 'Іспанія'),RO:t('Romania', 'Румунія'),UA:t('Ukraine', 'Україна')};
  const marketStatus={available:t('listed in stock', 'вказано в наявності'),unavailable:t('out of stock', 'немає в наявності'),redirected:t('link opens a category page', 'посилання веде до категорії'),listed:t('product listed, stock unconfirmed', 'сторінка товару є, залишок не підтверджено'),unverified:t('could not verify', 'не вдалося підтвердити')};
  const productLink = (product,prefix) => `<li><a href="${productHref(product.url)}" target="_blank" rel="noopener noreferrer">${prefix?`${text(prefix)} · `: ''}${text(product.label)}</a>
    ${Object.entries(product.markets??{}).map(([key,m])=>`<small><a href="${productHref(m.url??product.url)}" target="_blank" rel="noopener noreferrer">${marketName[key]}</a> · ${marketStatus[m.availability]??marketStatus.unverified}${m.price!==undefined?` · ${number.format(m.price)} ${text(m.currency)}`:''} · ${text(m.checkedOn)}${m.note?` · ${text(m.note)}`:''}</small>`).join('')}</li>`;
  const products = ref => `<ul class="season-products">${productLink(ref.original,t('Original from the PDF', 'Оригінал з PDF'))}${ref.alternatives.map(a=>productLink(a,a.kind==='component'?t('Part of the set', 'Частина комплекту'):t('Alternative from the PDF', 'Альтернатива з PDF'))).join('')}</ul>`;

  function capsuleCard(c,print) {
    const all=[...new Set([...c.core,...c.supporting,...c.outfits.flatMap(id=>book.outfitById.get(id).pieceIds)])];
    const repeats=all.filter(id=>capsules.filter(row=>row.core.includes(id)||row.supporting.includes(id)).length>1);
    return `<article id="${print?'print-':''}capsule-${c.id}"><h3>${text(c.title)}</h3>
      ${print?'':`<p>${text(c.occasions)} ${tones(c.tones)}</p>${photos(c.core.slice(0,3),false,true)}
      <details class="day-detail"><summary>${t('Pieces and outfits', 'Речі й образи')}</summary>`}
      <p class="eyebrow">${capsuleStates[c.status]} ${tones(c.tones)}</p>
      ${print?`<p><b>${text(c.occasions)}</b></p>`:''}<p>${text(c.formula)}</p>
      ${print?photos([...c.core.slice(0,4),...c.supporting.slice(0,3)]):
      `<h4>${t('Core pieces', 'Основні речі')}</h4>${photos(c.core,true)}<h4>${t('Extras, shoes, and accessories', 'Доповнення, взуття й аксесуари')}</h4>${photos(all.filter(id=>!c.core.includes(id)),true)}
      ${repeats.length?`<p class="small">${t('Works in several capsules', 'Працюють у кількох капсулах')} · ${list(repeats.slice(0,5).map(id=>itemTitle(item(id))))}</p>`:''}`}
      ${lookLinks(print?c.outfits.slice(0,5):c.outfits)}
      ${c.proposed?`<p class="small"><b>${t('Suggested variation', 'Запропонований варіант')}</b> · ${text(c.proposed.title)}. ${text(c.proposed.note)}</p>`:''}
      <p class="small">${text(c.missing)}</p>
      ${c.candidates.length?`<p class="capsule-looks">${(print?c.candidates.slice(0,3):c.candidates).map(id=>`<a href="#${print?`print-shop-${candidates.get(id).tier}`:`wish-${id}`}">${text(candidates.get(id).title)} · ${text(statuses[candidates.get(id).status])}</a>`).join('')}${print&&c.candidates.length>3?`<small>${t('Another', 'Ще')} ${c.candidates.length-3} ${t('on the list', 'у списку')}</small>`:''}</p>`:''}
      ${!print?`<p class="small">${t('Swaps for existing outfits', 'Заміни у готових образах')}</p>${garmentLinks([...new Set(c.outfits.flatMap(id=>book.outfitById.get(id).alternatives?.map(a=>a.pieceId)??[]))])}</details>`:''}
      </article>`;
  }
  const capsulePages = wrap(capsules,2).map((pair,i)=>section(i===0?'capsules-0':`capsules-${i}`,'capsules seasonal-capsule',
    `${heading(t('Seasonal capsules', 'Сезонні капсули'),pair.map(c=>c.title).join(t(' and ', ' і ')),t('Ready-to-wear combinations and gaps to check.', 'Готові поєднання з гардероба та функції для перевірки.'))}
      <div class="capsule-grid">${pair.map(c=>capsuleCard(c,true)).join('')}</div>`));
  const capsuleOnline = section('capsules-0','capsules seasonal-capsule',`
    ${heading('',t('Seasonal capsules', 'Сезонні капсули'))}
    <div class="capsule-grid">${capsules.map(c=>capsuleCard(c,false)).join('')}</div>`);

  const pending = inventory.filter(raw=>!books.has(raw.id));
  function bookSummary(b) {
    const bItems=b.itemIds.map(id=>refs.get(id));
    const listing=bItems.map(i=>comparisons.get(i.id));
    const present=listing.filter(i=>['exact','functional'].includes(i.match)).length;
    return `<p>${text(b.author)} · ${b.pageCount} ${t('pages', 'сторінок')} · ${text(b.purpose)}</p>
      <p>${text(b.aesthetic)} ${tones(b.palette)}</p>
      <p class="small">${list(Object.entries(b.sections).map(([label,span])=>`${label} · ${t('p.', 'с.')} ${range(span)}`))}</p>
      <p class="small">${text(b.notes)}</p>
      <p class="small">${bItems.length} ${t('items', 'позицій')} · ${present} ${t('matches by shape or function', 'збігів за силуетом або функцією')}</p>`;
  }
  const analysisPages = lookbooks.map((b,i)=>section(i===0?'lookbooks':`book-${b.id}`,'lookbook-page',`
    ${heading(t('Purchased lookbook analysis', 'Аналіз придбаних лукбуків'),b.title)}
    <div class="season-summary">${bookSummary(b)}<h3>${t('How to use it', 'Як застосувати')}</h3>
    <ul class="season-list">${b.techniques.map(note=>`<li>${text(note)}</li>`).join('')}</ul>
    <p class="small">${list(b.categories)}</p></div>`));
  if (pending.length) analysisPages.push(section('lookbook-pending','lookbook-page',`${heading(t('Purchased lookbook analysis', 'Аналіз придбаних лукбуків'),t('Awaiting review', 'Очікують перегляду'))}<p>${list(pending.map(b=>b.filename))}</p>`));
  const comparisonsPrint = lookbooks.map((b,i)=>{
    const ids=b.itemIds.map(id=>refs.get(id)).filter(r=>['exact','functional'].includes(comparisons.get(r.id).match));
    const selected=ids.filter((r,j)=>ids.findIndex(other=>other.category===r.category)===j).slice(0,5);
    return section(i===0?'look-matches':`comparison-${b.id}`,'lookbook-page',`
      ${heading(t('What I already own', 'Що вже є в моєму гардеробі'),b.title,t('Examples of similar pieces across categories. See the full comparison in the web version.', 'Приклади аналогів різних категорій із фото наявних речей. Повне порівняння доступне в HTML.'))}
      <div class="match-samples">${selected.map(r=>{
        const match=comparisons.get(r.id);
        return `<article>${photos(match.fitsIds.slice(0,1))}<h3>${text(r.title)}</h3>
          <p class="small">${t('P.', 'С.')} ${r.source.page} · ${matchLabels[match.match]}</p><p>${text(match.reason)}</p></article>`;
      }).join('')}</div>`);
  });
  const compareOnline=section('lookbooks','lookbook-page',`
    ${heading('',t('Lookbook analysis', 'Аналіз лукбуків'))}
    ${pending.length?`<p>${t('Awaiting review', 'Очікують перегляду')} · ${list(pending.map(b=>b.filename))}</p>`:''}
    ${lookbooks.map(b=>`<details class="season-compare" id="book-${b.id}"><summary><span>${text(b.title)}</span><small>${t('Items', 'Позицій')}: ${b.itemIds.length}</small></summary>${bookSummary(b)}
      <p><a href="#${bookShoppingId(b)}">${t('Shopping list from this lookbook', 'Список покупок із цього лукбука')} ↗</a></p>
      <ul class="season-list">${b.techniques.map(t=>`<li>${text(t)}</li>`).join('')}</ul>
      <h4>${t('Comparison with the wardrobe', 'Порівняння з гардеробом')}</h4>
      ${b.itemIds.map(id=>{
        const ref=refs.get(id), matched=comparisons.get(id);
        return `<details id="ref-${id}" class="day-detail"><summary><b>${text(ref.title)}</b><span>${t('p.', 'с.')} ${ref.source.page} · ${text(statuses[matched.status])}</span></summary>
          <p>${list([groups[ref.category],ref.brand,ref.color,ref.silhouette,ref.material].filter(Boolean))}</p>
          <p><b>${matchLabels[matched.match]}</b> · ${text(matched.reason)}</p>
          ${matched.fitsIds.length?photos(matched.fitsIds,true)+garmentLinks(matched.fitsIds):''}${products(ref)}
        </details>`;
      }).join('')}</details>`).join('')}`);
  const recreated = formulas.filter(f=>book.outfitById.get(f.outfitId)?.sourceFormulaId===f.id);
  const recreationPages = wrap(recreated,2).map((pair,i)=>section(i===0?'recreated':`recreated-${i}`,'looks seasonal-recreated',
    `${heading(t('Recreate the inspiration with your own pieces', 'Як повторити референси своїми речами'),t('Outfits from lookbooks', 'Образи з лукбуків'))}
      <div class="outfit-grid">${pair.map(f=>{
        const outfit=book.outfitById.get(f.outfitId);
        return `<div><div class="season-source"><span class="eyebrow">${text(source(f))}</span><p>${text(f.concept)}</p></div>${outfitCard(outfit,book,true)}</div>`;
      }).join('')}</div>`));
  const recreationOnline=section('recreated','lookbook-page',`
    ${heading(t('Adaptations', 'Адаптації'),t('Recreate the inspiration with your own pieces', 'Як повторити референси своїми речами'),t('Outfits assembled from your wardrobe using Fits cutouts.', 'Підібрані комбінації з твоїми речами та оригінальними вирізками Fits.'))}
    <div class="season-board-grid">${formulas.map(f=>`<article><span class="eyebrow">${text(source(f))}</span>
      <h3>${text(f.concept)}</h3><p>${text(f.adaptation)}</p>
      ${f.outfitId?`${flatlay(book.outfitById.get(f.outfitId).pieceIds.map(item),true)}${lookLinks([f.outfitId])}`:''}</article>`).join('')}</div>`);
  const formulasPage=section('season-formulas','lookbook-page',`${heading(t('In practice', 'Практика'),t('Outfit formulas by season', 'Формули образів на різні сезони'))}
    <div class="season-formula-grid">${capsules.map(c=>`<article><h3>${text(c.title)}</h3><p>${text(c.formula)}</p></article>`).join('')}</div>`);

  const facts = row => `<p class="small">${list([row.color,row.shape,row.material])}</p><p>${text(row.purpose)}</p><p>${text(row.avoid)}</p>`;
  const linksText = row => [...row.referenceItemIds.map(id=>source(refs.get(id).source)),...(row.pinterestRefs??[]).map(ref=>pinLabel(book,ref,t))];
  const retailPhoto=(product,lazy=true)=>`<img src="../${esc(product.image)}" alt="${text(product.label)}"${lazy?' loading="lazy" decoding="async"':''}>`;
  const requiresCheck=row=>row.status==='VERIFY_AT_HOME'||row.tier==='wait';
  const lookbookRows=(rows,b,verify=false)=>`<ol>${rows.map(row=>{
    const example=row.examples?.find(p=>p.image)??row.examples?.[0];
    const offer=Object.values(example?.markets??{}).find(m=>m.price!==undefined);
    const pages=row.referenceItemIds.map(id=>refs.get(id).source).filter(ref=>ref.bookId===b.id).map(ref=>ref.page);
    const action=verify?statuses.VERIFY_AT_HOME:{multiplier:t('Buy', 'Купити'),seasonal:t('Try on', 'Приміряти'),accent:t('Style accent', 'Акцент до стилю')}[row.tier]??statuses[row.status];
    return `<li data-lookbook-pick="${text(row.id)}">${example?.image?retailPhoto(example):''}<div><p class="winter-pick-label">${text(action)} · ${t('p.', 'с.')} ${text([...new Set(pages)].join(', '))}</p>
    <h4><a href="#wish-${row.id}">${text(row.title)}</a></h4><p>${text(row.purpose)}</p>
    ${example&&!verify?`<a class="winter-store" href="${productHref(example.url)}" target="_blank" rel="noopener noreferrer">${text(example.label.split(' · ')[0])}${offer?` · ${number.format(offer.price)} ${text(offer.currency)}`:''} ↗</a>`:''}</div></li>`;
  }).join('')}</ol>`;
  const lookbookShopping=`<nav class="lookbook-shopping-nav" aria-label="${t('Shopping by lookbook', 'Покупки за лукбуками')}">${lookbooks.map(b=>`<a href="#${bookShoppingId(b)}">${text(b.title)} <span aria-hidden="true">↓</span></a>`).join('')}</nav>${lookbooks.map(b=>{
    const rows=shoppingByBook.get(b.id);
    const active=rows.filter(row=>!requiresCheck(row));
    const featured=active.filter(row=>b.id!==winterBookId||row.winterPriority).sort((a,c)=>(a.winterPriority??0)-(c.winterPriority??0));
    const other=active.filter(row=>!featured.includes(row));
    const verify=rows.filter(requiresCheck);
    const id=bookShoppingId(b);
    return `<section id="${id}" class="winter-shopping" data-lookbook-list aria-labelledby="${id}-title">
      <h3 id="${id}-title">${text(b.title)}</h3>${lookbookRows(featured,b)}
      ${other.length?`<details data-lookbook-group><summary>${t('More options from this lookbook', 'Інші варіанти з лукбука')}</summary>${lookbookRows(other,b)}</details>`:''}
      ${verify.length?`<details data-lookbook-group><summary>${t('Check at home first', 'Спочатку перевірити вдома')}</summary>${lookbookRows(verify,b,true)}</details>`:''}
      <p class="small" data-lookbook-empty${rows.length?' hidden':''}>${t('This lookbook’s shopping list is empty.', 'Список покупок із цього лукбука порожній.')}</p></section>`;
  }).join('')}`;
  const shopOffer=product=>`<li class="shop-offer">
    <a class="shop-offer-link" href="${productHref(product.url)}" target="_blank" rel="noopener noreferrer">
    ${product.image?retailPhoto(product):''}<span>${text(product.label)} <span aria-hidden="true">↗</span></span></a>
    ${Object.entries(product.markets).map(([market,m])=>`<div class="offer-market"><strong>${m.price!==undefined?`${number.format(m.price)} ${text(m.currency)}`:marketName[market]}</strong>
      <span>${m.price!==undefined?`${marketName[market]} · `:''}${text(marketStatus[m.availability]??marketStatus.unverified)}</span></div>
      <details class="offer-terms"><summary>${t('Details', 'Деталі')} · ${text(m.checkedOn)}</summary><p>${text(m.note??'')}</p>
      ${m.url&&m.url!==product.url?`<a href="${productHref(m.url)}" target="_blank" rel="noopener noreferrer">${t('Page for', 'Сторінка для')} ${marketName[market]} ↗</a>`:''}</details>`).join('')}
    </li>`;
  const wishVisual=(row,lead,purchased)=>{
    if(!lead&&!purchased?.image) return '';
    const owned=row.comparisonPieceId&&item(row.comparisonPieceId);
    const leadVisual=purchased?.image
      ?`<button type="button" data-piece="${esc(purchased.pieceId)}">${pic(purchased,'',true)}<span>${t('Purchased', 'Придбано')} · ${text(purchased.brand||itemTitle(purchased))}</span></button>`
      :`<a href="${productHref(lead.url)}" target="_blank" rel="noopener noreferrer">${retailPhoto(lead)}<span>${text(lead.label)} ↗</span></a>`;
    return `<div class="wish-visual${owned?' wish-compare':''}">
      ${leadVisual}
      ${owned?`<button type="button" data-piece="${esc(owned.pieceId)}">${pic(owned,'',true)}<span>${t('Already owned', 'Уже є')} · ${text(owned.brand||itemTitle(owned))}</span></button>`:''}
    </div>`;
  };
  const outfitPreview=row=>{
    const outfit=book.outfitById.get(row.boards[0]);
    if(!outfit || (row.tier!=='multiplier'&&!row.winterPriority)) return '';
    const pieces=outfit.pieceIds.filter(id=>!row.replaceIds.includes(id)).map(item).filter(p=>p.image&&p.slot!=='accessory').slice(0,3);
    if(!pieces.length) return '';
    return `<div class="wish-styling"><a href="#look-${outfit.id}">${text(outfit.name)} · ${t('outfit to try', 'образ для примірки')} ↗</a>
      <div>${pieces.map(p=>`<button type="button" data-piece="${esc(p.pieceId)}" aria-label="${text(itemTitle(p))}">${pic(p,'',true)}</button>`).join('')}</div></div>`;
  };
  const proposedBoards = row => `<ul class="wish-variants">${row.boards.map(id=>{
    const outfit=book.outfitById.get(id);
    const change=outfit.pieceIds.find(id=>row.replaceIds.includes(id) ||
      (row.category==='shoe'&&item(id).slot==='footwear') || (row.category==='bag'&&item(id).slot==='bag'));
    return `<li><a href="#look-${id}">${id} · ${text(outfit.name)}</a>${change?` · ${t('variation instead of', 'варіація замість')} «${text(itemTitle(item(change)))}»`:t(' · try it with the outfit', ' · приміряти разом із комплектом')}</li>`;
  }).join('')}</ul>`;
  const wishCard = (row,print,compactPrint=false)=> {
    const sourceItems=row.referenceItemIds.map(id=>refs.get(id));
    const examples=row.tier==='skip'?[]:row.examples??[];
    const purchased=importedPurchaseByCandidate.get(row.id);
    const status=purchased?purchaseStates.purchased:statuses[row.status];
    const lead=examples.find(product=>product.image&&Object.values(product.markets).some(m=>['available','listed'].includes(m.availability)))??examples.find(product=>product.image);
    const eur = [...sourceItems.flatMap(r=>[r.original,...r.alternatives]),...examples].flatMap(p=>Object.values(p.markets??{}))
      .filter(m=>m.currency==='EUR'&&['available','listed'].includes(m.availability)&&typeof m.price==='number').map(m=>m.price);
    const exampleLinks=examples.map(p=>`<a href="${productHref(p.url)}">${text(p.label)}</a>`).join(' · ');
    if(print && (row.tier==='multiplier'||compactPrint) && lead) return `<article><div class="print-wish-photo">${retailPhoto(lead,false)}</div>
      <h3>${text(row.title)}</h3><p>${text(row.purpose)}</p><p class="small">${list(linksText(row).slice(0,2))}</p>
      <p class="small">${exampleLinks}</p></article>`;
    if(print) return `<article><span class="eyebrow">${text(status)}</span><h3>${text(row.title)}</h3>${facts(row)}
      <p class="small">${list(row.partners.slice(0,3).map(id=>itemTitle(item(id))))}</p>
      <p class="small">${list(row.boards)}${linksText(row).length?` · ${text(linksText(row).slice(0,2).join(' · '))}`:''}</p>
      ${examples.length?`<p class="small">${t('Example items', 'Приклади моделей')} · ${exampleLinks}</p>`:''}</article>`;
    const search=[row.title,row.color,groups[row.category],row.material,...examples.map(p=>p.label)].join(' ');
    return `<article id="wish-${row.id}" data-wish="${row.id}" data-search="${text(search)}" data-season="${row.seasons.join(' ')}" data-category="${row.category}" data-tier="${row.tier}" data-status="${row.status}" data-eur="${eur.length?Math.min(...eur):''}">
      ${row.tier==='wait'?'':wishVisual(row,lead,purchased)}
      ${row.tier==='multiplier'?'':`<span class="wish-status">${text(status)}</span>`}<h3>${text(row.title)}</h3><p>${text(row.purpose)}</p>
      ${row.tier==='multiplier'&&sourceItems.length?`<p class="wish-sources">${sourceItems.map(r=>`<a href="#ref-${r.id}">${text(source(r.source))}</a>`).join('')}</p>`:''}
      ${examples.length?`<details class="day-detail wish-offers"><summary>${t('Items and prices', 'Моделі й ціни')} <span>${examples.length}</span></summary>
      <ul class="season-products shop-offers">${examples.map(shopOffer).join('')}</ul></details>`:''}
      <details class="day-detail wish-notes"><summary>${t('Fit and styling', 'Посадка й поєднання')}</summary>
      <p class="small">${list([row.color,row.shape,row.material])}</p><p>${text(row.avoid)}</p>
      ${row.ownedIds?.length?`<p class="small"><b>${t('Already in the wardrobe', 'Уже в гардеробі')}</b> · ${list(row.ownedIds.map(id=>itemTitle(item(id))))}</p>`:''}
      ${outfitPreview(row)}${garmentLinks(row.partners)}${proposedBoards(row)}
      ${sourceItems.map(r=>`<p><a href="#ref-${r.id}">${text(source(r.source))}</a> · ${text(r.title)}</p>${products(r)}`).join('')}
      ${row.pinterestRefs?.length?`<p class="pin-links">${row.pinterestRefs.map(ref=>`<a href="#pin-${ref.pinId}">${text(pinLabel(book,ref,t))}</a>`).join('')}</p>`:''}
      </details><label class="purchase-field"><span class="sr-only">${t('My status', 'Моя позначка')}</span><select data-purchase="${row.id}">${options(purchaseStates,t('My status', 'Моя позначка'))}</select></label></article>`;
  };
  const shoppingPages=[section('shopping-0','lookbook-page',`${heading(t('All items', 'Єдиний список'),t('Shopping priorities', 'Пріоритети покупок'),t('Start with the highest-priority items and try them with pieces you already wear.', 'Почни з позицій першого пріоритету й приміряй їх із речами, які вже носиш.'))}
    <div class="season-formula-grid">${Object.entries(tiers).map(([k,label])=>`<article><h3>${text(label)}</h3><p>${book.shopping.filter(s=>s.tier===k).length} ${t('items', 'позицій')}</p></article>`).join('')}</div>`),
    ...lookbooks.flatMap(b=>wrap(shoppingByBook.get(b.id).filter(row=>!requiresCheck(row)&&!completedStages.has(purchases.records[row.id]?.stage)),3)
      .map((batch,i)=>section(`print-${bookShoppingId(b)}-${i}`,'shopping',`${heading(b.title,t('Shopping list', 'Список покупок'))}
      <div class="shopping-grid">${batch.map(row=>wishCard(row,true,true)).join('')}</div>`))),
    ...Object.entries(tiers).flatMap(([key,label])=>wrap(book.shopping.filter(w=>w.tier===key),3).map((batch,i)=>section(`print-shop-${key}${i?'-'+i:''}`,'shopping',`
      ${heading(label,key==='skip'?t('What to skip', 'Що не потрібно купувати'):t('What to add', 'Що варто докупити'),key==='wait'?t('Check what you own first.', 'Спочатку перевірити наявність удома.'):t('The linked outfits and pieces show how each item fits into the wardrobe.', 'Назви образів і речей показують місце кандидата в гардеробі.'))}
      <div class="shopping-grid">${batch.map(w=>wishCard(w,true)).join('')}</div>`)))];
  const shopLabels={multiplier:t('Top picks', 'Що варто купити насамперед'),seasonal:t('Seasonal', 'На сезон'),accent:t('Optional', 'За бажанням'),wait:t('Check at home first', 'Спочатку перевірити вдома'),skip:t('Already owned or safe to skip', 'Уже є або можна пропустити')};
  const shoppingOnline=section('shopping-0','shopping seasonal-wishlist',`
    ${heading('',t('Shopping', 'Покупки'))}
    <div class="shopping-shortcuts"><a href="#purchases">${t('My statuses', 'Мої позначки')} ↗</a><a href="#winter-stock">${t('What you already own for winter', 'Що вже є на зиму')} ↗</a></div>${lookbookShopping}
    <form class="toolbar" id="wish-filter" aria-label="${t('Shopping filters', 'Фільтри покупок')}">
      <label class="filter-search"><span class="sr-only">${t('Search', 'Пошук')}</span><input type="search" name="search" placeholder="${t('Garment or brand', 'Річ або бренд')}"></label>
      <label>${t('Category', 'Категорія')}<select name="category">${options(groups,t('All categories', 'Усі категорії'))}</select></label>
      <label>${t('Priority', 'Пріоритет')}<select name="tier">${options(shopLabels,t('All priorities', 'Усі пріоритети'))}</select></label>
      <button class="clear-filters" type="reset">${t('Reset', 'Скинути')}</button><output aria-live="polite"></output>
      <details class="advanced-filters"><summary>${t('More filters', 'Більше фільтрів')}</summary><div>
      <label>${t('Season', 'Сезон')}<select name="season">${options(seasons,t('All seasons', 'Усі сезони'))}</select></label>
      <label>${t('Status', 'Статус')}<select name="status">${options(statuses,t('All statuses', 'Усі статуси'))}</select></label>
      <label>${t('My status', 'Моя позначка')}<select name="stage">${options(purchaseStates,t('All personal statuses', 'Усі позначки'))}</select></label>
      <label>${t('Budget per item, EUR', 'Бюджет на річ, EUR')}<input type="number" min="0" step=".01" name="budget" inputmode="decimal"></label>
      <label class="include-unknown"><input type="checkbox" name="unknown" checked> ${t('Include items without a verified EUR price', 'Показати без перевіреної ціни в EUR')}</label>
      </div></details>
    </form><p id="wish-empty" class="empty-state" hidden>${t('No matches. Try a different search or reset the filters.', 'Збігів немає. Спробуй інший запит або скинь фільтри.')}</p>${Object.entries(shopLabels).map(([key,label])=>{
      const cards=book.shopping.filter(w=>w.tier===key).map(w=>wishCard(w,false)).join('');
      return cards?`<section data-wish-tier${key==='multiplier'?' id="buy-first"':''}><h3>${text(label)}</h3><div class="shopping-grid">${cards}</div></section>`:'';
    }).join('')}`);
  const tracker=section('purchases','lookbook-page',`${heading(t('My statuses', 'Мої позначки'),t('Shopping and checks', 'Покупки й перевірки'),t('Changes are saved in this browser. Export your statuses to update your local wardrobe data.', 'Зміни зберігаються в цьому браузері. Експорт допомагає оновити локальну базу гардероба.'))}
    <div class="tracker-actions"><button type="button" id="purchase-export">${t('Export JSON', 'Експортувати JSON')}</button>
    <label>${t('Import JSON', 'Імпортувати JSON')} <input type="file" id="purchase-import" accept="application/json,.json"></label></div>
    <p id="purchase-message" aria-live="polite"></p><ul id="purchase-list"></ul>
    ${book.suggestions.length?`<h3>${t('Outfits with new pieces', 'Образи з новими речами')}</h3><div class="season-board-grid">${book.suggestions.map(s=>`<article>${flatlay(s.pieceIds.map(item),true)}
    <h4>${text(book.outfitById.get(s.base).name)}</h4><p>${text(itemTitle(item(s.purchase)))}</p><a href="#look-${s.base}">${t('Original outfit', 'Базовий образ')} ↗</a></article>`).join('')}</div>`:''}
    <template id="purchase-settings" data-value="${esc(JSON.stringify(purchases))}" data-states="${esc(JSON.stringify(purchaseStates))}"></template>`);
  return { slides:[...capsulePages,...analysisPages,...comparisonsPrint,...recreationPages,formulasPage,...shoppingPages],
    online:[capsuleOnline,compareOnline,recreationOnline,formulasPage,shoppingOnline,tracker], formulasById, source };
}
