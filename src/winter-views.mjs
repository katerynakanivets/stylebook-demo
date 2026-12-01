export function winterViews(book, ui) {
  const { esc, heading, section, pic, itemTitle, detailBtn, t }=ui;
  const { winter }=book;
  const item=id=>book.itemById.get(id);
  const innerHeading=heading(t('Warm layers and footwear', 'Утеплення й взуття'),t('Winter pieces you already own', 'Зимові речі, які вже є'),winter.intro);
  const picks = ids=>`<div class="winter-picks">${ids.map(id=>`<figure>${pic(item(id))}
    <figcaption>${esc(itemTitle(item(id)))}</figcaption></figure>`).join('')}</div>`;
  const check=`<p class="small winter-check"><b>${t('Check at home.', 'Перевірити вдома.')}</b> ${esc(winter.verify)}</p>`;
  const print = section('winter-stock','winter-stock',`${innerHeading}${picks(winter.highlights)}${check}`);
  const online = section('winter-stock','winter-stock',`${innerHeading}${picks(winter.highlights)}${check}
    <div class="winter-details">${winter.groups.map(group=>`<details class="day-detail"><summary><b>${esc(group.title)}</b><span>${group.fitsIds.length} ${t('pieces', 'речей')}</span></summary>
      <p>${esc(group.note)}</p><div class="detail-links">${group.fitsIds.map(id=>detailBtn(id,itemTitle(item(id)))).join('')}</div></details>`).join('')}</div>`);
  return {print,online};
}
