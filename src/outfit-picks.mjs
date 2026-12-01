export const dailyOccasions={any:'Будь-яка нагода',everyday:'Справи й повсякденні виходи',travel:'Місто й подорожі',feminine:'Вечеря й зустрічі',warm:'Відпочинок і прогулянки'};
export const dailyWeather={warm:'Тепло й сухо',hot:'Спекотно',cool:'Прохолодно й сухо',cold:'Холодно й сухо',snow:'Сніг',rain:'Дощ або мокра сльота'};

const pieceTitle=piece=>piece.review?.title??piece.name;
const itemSeasons=piece=>piece.review?.seasons?.length?piece.review.seasons:piece.seasons;
const suitsSeason=(piece,season)=>!season||!itemSeasons(piece)?.length||itemSeasons(piece).includes(season);
const neutrals=new Set(['black','gray','lightGray','white','cream','beige','brown','navy']);

function varied(rows,limit) {
  const picks=[];
  let remaining=[...rows];
  while(picks.length<limit&&remaining.length) {
    const rank=row=>row.score-Math.max(0,...picks.map(pick=>
      (pick.outfit.group===row.outfit.group?4:0)+(pick.outfit.seasons.join(' ')===row.outfit.seasons.join(' ')?3:0)+
      row.pieceIds.filter(id=>id!==row.with&&pick.pieceIds.includes(id)).length*3));
    remaining.sort((a,b)=>rank(b)-rank(a));
    const pick=remaining.shift();
    picks.push(pick);
    const key=[...pick.pieceIds].sort().join(' ');
    remaining=remaining.filter(row=>row.outfit.id!==pick.outfit.id&&[...row.pieceIds].sort().join(' ')!==key);
  }
  return picks;
}

function substitute(piece,previous) {
  if(piece.slot!==previous.slot||piece.group!==previous.group||piece.category!==previous.category) return -1;
  if(Math.abs((piece.warmth??3)-(previous.warmth??3))>1||Math.abs((piece.formality??3)-(previous.formality??3))>1) return -1;
  if(piece.slot==='top'&&piece.layerRole?.length&&previous.layerRole?.length&&
    !piece.layerRole.some(role=>previous.layerRole.includes(role))) return -1;
  if(piece.colors?.some(color=>previous.colors?.includes(color))) return 8;
  if(piece.colors?.length&&piece.colors.every(color=>neutrals.has(color))) return 2;
  return -1;
}

export function looksWithPiece(book,piece) {
  const id=piece.pieceId;
  const rows=[];
  const purchases=new Map(book.suggestions.filter(s=>s.purchase===id).map(s=>[s.base,s]));
  for(const outfit of book.outfits) {
    const row={outfit,pieceIds:outfit.pieceIds};
    if(outfit.pieceIds.includes(id)) {
      rows.push({...row,score:120});
      continue;
    }
    const purchased=purchases.get(outfit.id);
    if(purchased) {
      rows.push({...row,...purchased,with:id,seasonOverlap:outfit.seasons.filter(season=>suitsSeason(piece,season)),score:90});
      continue;
    }
    const explicit=outfit.alternatives?.find(alt=>alt.pieceId===id);
    const compatibleSeasons=outfit.seasons.filter(season=>suitsSeason(piece,season)&&(!explicit?.seasons||explicit.seasons.includes(season)));
    if(!compatibleSeasons.length) continue;
    const peers=outfit.pieceIds.map(peerId=>book.itemById.get(peerId));
    const candidates=peers.filter(peer=>peer.slot===piece.slot).map(peer=>({peer,score:substitute(piece,peer)}))
      .sort((a,b)=>b.score-a.score);
    const replacement=explicit&&candidates.length===1?candidates[0]:candidates.find(candidate=>candidate.score>=0);
    if(!replacement) continue;
    const partnerCount=outfit.pieceIds.filter(peerId=>piece.review?.partners?.includes(peerId)).length;
    const previous=replacement.peer.pieceId;
    rows.push({...row,replacement:previous,with:id,seasonOverlap:compatibleSeasons,
      pieceIds:outfit.pieceIds.map(peerId=>peerId===previous?id:peerId),
      score:(explicit?60:30)+replacement.score+Math.min(4,partnerCount)*2,condition:explicit?.conditions});
  }
  return varied(rows,5);
}

const waterProtection=piece=>{
  const evidence=[piece?.description,piece?.note,piece?.review?.notes].filter(Boolean).join(' ');
  return /\bwaterproof\b|водонепроникн/i.test(evidence)&&!/\bnot waterproof\b|без водозахисту|не водонепроникн/i.test(evidence);
};

function dailyProfile(book,outfit) {
  const pieces=outfit.pieceIds.map(id=>book.itemById.get(id));
  const shoes=pieces.find(piece=>piece.slot==='footwear');
  if(!shoes) return [];
  const outer=pieces.find(piece=>piece.slot==='outerwear')??pieces.find(piece=>piece.group==='blazer');
  const closed=!['sandal','slippers'].includes(shoes.category);
  const insulated=outer?.warmth>=5&&outer.category==='jacket';
  const seasons=outfit.seasons;
  const weather=outfit.weather??'';
  const layer=pieces.find(piece=>piece.slot==='top'&&piece.warmth>=3);
  const notes={};
  if(seasons.includes('summer')&&!outer&&/тепл|спекот/i.test(weather)) {
    notes.hot=`Взуття — ${pieceTitle(shoes)}. Залиш верх легким, якщо більшість часу будеш надворі.`;
  }
  if(seasons.some(season=>season!=='winter')&&!insulated&&!(outer?.warmth>=4&&layer)&&/тепл|м[’'ʼ]як/i.test(weather)) {
    notes.warm=outer?`${pieceTitle(outer)} можна зняти в приміщенні.`:`${pieceTitle(shoes)} підійдуть для сухого покриття.`;
  }
  if(seasons.some(season=>['spring','fall'].includes(season))&&closed&&!insulated&&(outer||layer)&&!/тепл.*веснян/i.test(outfit.occasion??'')) {
    notes.cool=outer?`Верхній шар — ${pieceTitle(outer)}. Збережи його для частини маршруту надворі.`:
      `${pieceTitle(layer)} дає теплий шар. Для тривалої прогулянки перевір, чи потрібна куртка.`;
  }
  if(seasons.includes('winter')&&insulated&&shoes.category==='boot'&&/сух/i.test(weather)) {
    notes.cold=`${pieceTitle(outer)} і ${pieceTitle(shoes)} для сухого холоду. На мокрому покритті потрібна інша пара.`;
  }
  if(seasons.includes('winter')&&insulated&&shoes.category==='outdoor-shoes') {
    notes.snow=`Взуття — ${pieceTitle(shoes)}. Верхній шар — ${pieceTitle(outer)}. Перевір зчеплення підошви на своєму маршруті.`;
  }
  if(closed&&outer&&waterProtection(shoes)&&waterProtection(outer)) {
    notes.rain=`Водозахищений верх — ${pieceTitle(outer)}. Взуття — ${pieceTitle(shoes)}. Зважай на зчеплення підошви на мокрій поверхні.`;
  }
  return Object.entries(notes).map(([condition,note])=>({condition,note}));
}

export function dailySelections(book) {
  const related={everyday:['scandi','travel','warm'],travel:['everyday','scandi','warm'],feminine:['scandi','everyday','warm'],warm:['travel','everyday','scandi']};
  const weatherRows=book.outfits.flatMap(outfit=>dailyProfile(book,outfit).map(profile=>({...profile,outfit,pieceIds:outfit.pieceIds})));
  return Object.fromEntries(Object.keys(dailyWeather).map(condition=>[condition,Object.fromEntries(Object.keys(dailyOccasions).map(occasion=>{
    const rows=weatherRows.filter(row=>row.condition===condition).map(row=>{
      const group=row.outfit.group;
      const exact=occasion==='any'||occasion===group;
      const close=(related[occasion]??[]).includes(group);
      return {...row,exact,score:(exact?50:close?26:10)-(row.outfit.occasion?.includes('пляж')&&occasion!=='warm'?10:0)};
    });
    return [occasion,varied(rows,3).map(row=>({id:row.outfit.id,note:row.note,exact:row.exact}))];
  }))]));
}
