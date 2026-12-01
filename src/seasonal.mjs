import { read } from './model.mjs';

export const statuses = {
  ALREADY_OWNED:'Уже є', ALTERNATIVE_OWNED:'Є заміна', VERIFY_AT_HOME:'Перевірити вдома',
  HIGH_PRIORITY:'Високий пріоритет', OPTIONAL:'За бажанням', SKIP:'Пропустити'
};
export const tiers = {
  multiplier:'Пріоритет 1 · Багато нових комбінацій', seasonal:'Пріоритет 2 · Для сезону',
  accent:'Пріоритет 3 · Акценти', wait:'Зачекати до грудневого аудиту', skip:'Що не потрібно купувати'
};
export const matchLabels = {
  exact:'Збіг за силуетом і функцією', functional:'Функціональний аналог', similar:'Стилістична альтернатива',
  verify:'Потрібна перевірка', none:'Немає задокументованого аналога'
};
export const purchaseStates = {
  interested:'Цікавить', owned:'Уже маю', purchased:'Придбано', rejected:'Відхилено', verification:'Перевірити вдома'
};
export const capsuleStates = {
  wearable:'Повністю носибельна', proposed:'З можливим доповненням', preliminary:'Попередня'
};

export async function loadSeasonal() {
  const names={
    inventory:'lookbook-scan', lookbooks:'lookbooks', referenceItems:'lookbook-items', matches:'lookbook-matches',
    formulas:'lookbook-formulas', capsules:'capsules', purchases:'purchases', localPieces:'local-wardrobe', sources:'reference-sources'
  };
  return Object.fromEntries(await Promise.all(Object.entries(names).map(async ([key,file])=>[key,await read(file)])));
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
