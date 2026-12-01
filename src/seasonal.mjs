import { read } from './model.mjs';

export function seasonalLabels(t) {
  const statuses = {
    ALREADY_OWNED:t('Already owned', 'Уже є'), ALTERNATIVE_OWNED:t('Alternative owned', 'Є заміна'), VERIFY_AT_HOME:t('Check at home', 'Перевірити вдома'),
    HIGH_PRIORITY:t('High priority', 'Високий пріоритет'), OPTIONAL:t('Optional', 'За бажанням'), SKIP:t('Skip', 'Пропустити')
  };
  const tiers = {
    multiplier:t('Priority 1 · Creates many combinations', 'Пріоритет 1 · Багато нових комбінацій'), seasonal:t('Priority 2 · Seasonal', 'Пріоритет 2 · Для сезону'),
    accent:t('Priority 3 · Accents', 'Пріоритет 3 · Акценти'), wait:t('Wait until the December audit', 'Зачекати до грудневого аудиту'), skip:t('What to skip', 'Що не потрібно купувати')
  };
  const matchLabels = {
    exact:t('Match by shape and function', 'Збіг за силуетом і функцією'), functional:t('Functional equivalent', 'Функціональний аналог'), similar:t('Styling alternative', 'Стилістична альтернатива'),
    verify:t('Needs checking', 'Потрібна перевірка'), none:t('No documented equivalent', 'Немає задокументованого аналога')
  };
  const purchaseStates = {
    interested:t('Interested', 'Цікавить'), owned:t('I already own it', 'Уже маю'), purchased:t('Purchased', 'Придбано'), rejected:t('Rejected', 'Відхилено'), verification:t('Check at home', 'Перевірити вдома')
  };
  const capsuleStates = {
    wearable:t('Ready to wear', 'Повністю носибельна'), proposed:t('With a possible addition', 'З можливим доповненням'), preliminary:t('Draft', 'Попередня')
  };
  return { statuses, tiers, matchLabels, purchaseStates, capsuleStates };
}

export async function loadSeasonal(readData = read) {
  const names={
    inventory:'lookbook-scan', lookbooks:'lookbooks', referenceItems:'lookbook-items', matches:'lookbook-matches',
    formulas:'lookbook-formulas', capsules:'capsules', purchases:'purchases', localPieces:'local-wardrobe', sources:'reference-sources'
  };
  return Object.fromEntries(await Promise.all(Object.entries(names).map(async ([key,file])=>[key,await readData(file)])));
}

export function outfitSuggestions(shopping, outfits, pieces, localPieces) {
  return localPieces.flatMap(entry => {
    const piece=pieces.get(entry.fitsId ?? entry.pieceId);
    const candidate=shopping.find(row=>row.id===entry.candidateId);
    if (!piece || !candidate) return [];
    return candidate.boards.flatMap(id=>{
      const outfit=outfits.get(id);
      if (!outfit || outfit.pieceIds.includes(piece.pieceId)) return [];
      const compatible=outfit.seasons.some(season=>candidate.seasons.includes(season) &&
        (!piece.seasons?.length || piece.seasons.includes(season)));
      if (!compatible) return [];
      const replacement=outfit.pieceIds.find(id=>pieces.get(id)?.slot===piece.slot &&
        (candidate.replaceIds.includes(id) || ['footwear','bag'].includes(piece.slot)));
      const slotCanBeAdded=['accessory','head','legBase'].includes(piece.slot);
      if (!replacement && !slotCanBeAdded) return [];
      const next=outfit.pieceIds.map(id=>id===replacement ? piece.pieceId : id);
      if (!replacement) next.push(piece.pieceId);
      return [{id:`suggest-${entry.candidateId}-${id}`,base:id, pieceIds:next, replacement:replacement??null, purchase:piece.pieceId}];
    });
  });
}
