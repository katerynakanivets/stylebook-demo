export function pinLabel(book, ref, t) {
  const pin=book.pinterest.byId.get(ref.pinId);
  const index=book.pinterest.pins.indexOf(pin)+1;
  return `Pinterest ${String(index).padStart(2,'0')}${pin?.outfits?.length>1?` · ${t('outfit', 'образ')} ${ref.look}`:''}`;
}

export function pinterestViews(book, ui) {
  const { esc, section, heading, source, swatches, detailBtn, itemTitle, t, language }=ui;
  const { pins, collection, findings, byId }=book.pinterest;
  const available=pins.filter(p=>p.image&&!p.duplicateOf);
  const reviewed=available.filter(p=>p.reviewed);
  const lookCount=reviewed.reduce((sum,p)=>sum+p.outfits.length,0);
  const format=ref=>pinLabel(book,ref,t);
  const thumbnail = (pin, lazy=false) =>
    `<img src="${source(pin.displayImage??pin.image)}" alt="${esc(pin.title??t('Pinterest reference', 'Референс Pinterest'))}"${lazy?' loading="lazy" decoding="async"':''}>`;
  const notes = forPrint => findings.map(f=>{
    const pin=byId.get(f.refs[0].pinId);
    return `<article>${thumbnail(pin,!forPrint)}
      <h3>${esc(f.title)}</h3>${forPrint?'':`<details><summary>${t('Styling idea and similar pieces', 'Прийом і подібні речі')}</summary>`}<p>${esc(f.notes)}</p>
      <p class="pin-links">${f.refs.map(ref=>`<a href="${forPrint?esc(byId.get(ref.pinId).sourceUrl):`#pin-${ref.pinId}`}">${esc(format(ref))}</a>`).join('')}</p>
       ${forPrint?`<p class="small">${f.fitsIds.slice(0,2).map(id=>esc(itemTitle(book.itemById.get(id)))).join(' · ')}</p>`:
        `<div class="detail-links">${f.fitsIds.map(id=>detailBtn(id,itemTitle(book.itemById.get(id)))).join('')}</div></details>`}
    </article>`;
  }).join('');
  const plural=new Intl.PluralRules(language).select(lookCount);
  const lookNoun={one:t('looks', 'поєднання'),few:t('looks', 'поєднання'),many:t('looks', 'поєднань'),other:t('looks', 'поєднання')}[plural];
  const intro=`${reviewed.length} ${t('pins reviewed', 'переглянутих пінів')} · ${lookCount} ${lookNoun}. ${t('Each look in a collage is analyzed individually.', 'У колажах прийоми розібрано за окремими образами.')}`;
  const link = `<a href="${esc(collection.collectionUrl)}" rel="noopener noreferrer">${t('Open collection', 'Відкрити колекцію')} ${esc(collection.name ?? 'Pinterest')} ↗</a>`;
  const print = section('pin-findings','pin-page',`${heading(t('Pinterest moodboard', 'Мудборд Pinterest'),t('From inspiration to your wardrobe', 'Від референсу до гардероба'),intro)}
    <div class="pin-findings">${notes(true)}</div>`);
  const online = section('pin-findings','pin-page',`${heading(t('Pinterest moodboard', 'Мудборд Pinterest'),t('From inspiration to your wardrobe', 'Від референсу до гардероба'),intro)}
    <p class="small">${link}</p><div class="pin-findings">${notes(false)}</div>
    <div class="pin-gallery">${available.map(pin=>`<article id="pin-${pin.id}">
      <figure>${thumbnail(pin,true)}<figcaption><span class="eyebrow">${esc(format({pinId:pin.id,look:1}).split(' · ')[0])}</span>
      <h3>${esc(pin.title??pin.description??t('Pinterest reference', 'Референс Pinterest'))}</h3></figcaption></figure>
      ${pin.tones?.length?swatches(pin.tones.map(t=>book.palette.tones[t])):''}
      ${pin.outfits?.length?`<details><summary>${pin.outfits.length>1?`${t('Breakdown of', 'Розбір')} ${pin.outfits.length} ${t('outfits', 'образів')}`:t('Outfit breakdown', 'Розбір образу')}</summary>
        <ol>${pin.outfits.map(look=>`<li>${esc(look.description)}</li>`).join('')}</ol></details>`:`<p class="small">${t('Awaiting visual review', 'Очікує візуального перегляду')}</p>`}
      ${pin.sourceUrl?`<a href="${esc(pin.sourceUrl)}" target="_blank" rel="noopener noreferrer">${t('Original pin', 'Оригінальний пін')} ↗</a>`:''}
      </article>`).join('')}</div>
    ${pins.some(p=>p.downloadError)?`<div class="small"><h3>${t('Unavailable images', 'Недоступні зображення')}</h3>${pins.filter(p=>p.downloadError)
    .map(p=>`<p>${esc(format({pinId:p.id,look:1}))} · ${esc(p.downloadError)}</p>`).join('')}</div>`:''}`);
  return {print,online};
}
