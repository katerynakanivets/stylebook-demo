import { mkdir, writeFile } from 'node:fs/promises';
import { colors } from '../src/model.mjs';

const allSeasons = ['spring', 'summer', 'fall', 'winter'];
const transitional = ['spring', 'fall'];
const pieces = [
  ['jacket', 'Шоколадна куртка', 'jacket', 'outerwear', 'brown', 4, ['fall', 'winter']],
  ['blazer', 'Сірий жакет', 'blazer', 'outerwear', 'gray', 3, transitional],
  ['jeans', 'Прямі сині джинси', 'jeans', 'bottom', 'blue', 3, allSeasons],
  ['tee', 'Кремова футболка', 'tshirt', 'top', 'cream', 1, allSeasons],
  ['bag', 'Бордова сумка', 'bag', 'bag', 'wine', 1, allSeasons],
  ['sweater', 'Трикотажний светр', 'sweater', 'top', 'cream', 4, ['spring', 'fall', 'winter']],
  ['trousers', 'Графітові брюки', 'trouser', 'bottom', 'gray', 3, allSeasons],
  ['sneakers', 'Кремові кеди', 'sneaker', 'footwear', 'cream', 2, ['spring', 'summer', 'fall']],
  ['loafers', 'Темні лофери', 'loafer', 'footwear', 'black', 2, transitional],
  ['boots', 'Шоколадні черевики', 'boot', 'footwear', 'brown', 4, ['fall', 'winter']]
].map(([id, name, category, slot, color, warmth, seasons]) => ({
  pieceId: 'demo-' + id, name, category, slot, colors: [color], warmth, seasons,
  review: { classification: 'CORE', seasons, partners: [], notes: 'Річ із вигаданого демонстраційного гардероба.' }
}));
const ids = names => names.split(' ').map(name => 'demo-' + name);
const outfits = [
  ['coffee', 'Кава в місті', 'everyday', 'blazer tee jeans loafers bag', 'gray cream blue wine'],
  ['gallery', 'Вечір у галереї', 'feminine', 'jacket sweater trousers boots bag', 'brown cream gray wine'],
  ['weekend', 'Вихідні пішки', 'travel', 'sweater tee jeans sneakers', 'cream blue'],
  ['studio', 'День у студії', 'everyday', 'blazer sweater trousers loafers', 'gray cream black'],
  ['market', 'Суботній ринок', 'travel', 'jacket tee jeans boots bag', 'brown cream blue wine'],
  ['sun', 'Сонячний день', 'warm', 'tee trousers sneakers bag', 'cream gray wine']
].map(([id, name, group, parts, tones]) => ({
  id: 'demo-' + id, name, group, pieceIds: ids(parts), tones: tones.split(' '),
  seasons: id === 'sun' ? ['summer'] : id === 'gallery' || id === 'market' ? ['fall'] : transitional,
  occasion: { everyday: 'Повсякденні справи', feminine: 'Вечірня зустріч', travel: 'Прогулянка містом', warm: 'Відпочинок' }[group],
  weather: id === 'sun' ? 'Тепла суха погода' : 'М’яка суха погода',
  instructions: 'Побудуй образ навколо нейтральної основи. Додай контраст кольором або фактурою.'
}));
const boards = [
  ['profile', 'Демонстраційний гардероб', 'Капсула повсякденних речей для міста.'],
  ['shape', 'Силуети', 'Поєднуй прямий крій зі структурованим верхом.'],
  ['colour', 'Колір', 'Повтори один акцент у сумці або взутті.'],
  ['dna', 'Візуальні опори', 'Денім, трикотаж і теплі нейтральні кольори.'],
  ['formulas', 'Робочі формули', 'Жакет, проста футболка і прямі джинси.'],
  ['checklist', 'Перед виходом', 'Звір погоду, нагоду й довжину маршруту.']
].map(([id, title, intro]) => ({ id, title, intro, entries: [], pieces: ids('blazer jeans bag') }));
const data = {
  wardrobe: { exportedOn: '2025-01-01', pieces, savedOutfits: [], lists: [] },
  overrides: {}, audit: {}, outfits, feedback: {},
  profile: {
    edition: 'Portfolio demo', subtitle: 'Демонстраційний лукбук',
    lead: 'Вигаданий гардероб і приклади образів для міста.',
    coverPieces: ids('jacket jeans bag'), corePieces: ids('blazer tee jeans sneakers sweater bag'),
    boards, moodboards: []
  },
  palette: { tones: colors, neutrals: ['cream', 'gray', 'brown', 'black'], accents: ['wine', 'blue'], combinations: [['cream', 'blue'], ['gray', 'wine'], ['cream', 'brown']] },
  shopping: [{
    id: 'demo-scarf', title: 'Вовняний шарф', color: 'Сірий', shape: 'Прямокутний', material: 'Вовна',
    purpose: 'Теплий додатковий шар для прохолодних днів.', avoid: 'Перевір комфорт матеріалу.',
    category: 'acc', status: 'OPTIONAL', tier: 'accent', seasons: ['fall', 'winter'],
    referenceItemIds: [], partners: ids('jacket sweater'), boards: ['demo-gallery'], replaceIds: []
  }],
  pinterest: { pins: [], collection: { collectionUrl: '#pin-findings', name: 'демо' }, findings: [] },
  winter: { intro: 'Теплий одяг для сухої погоди.', highlights: ids('jacket sweater boots'), groups: [], verify: 'Звір температуру й стан покриття.' },
  'lookbook-scan': [], lookbooks: [], 'lookbook-items': [], 'lookbook-matches': [], 'lookbook-formulas': [],
  capsules: [{
    id: 'demo-city', title: 'Міська капсула', status: 'wearable', occasions: 'Повсякденні виходи',
    tones: ['cream', 'blue', 'wine'], formula: 'Нейтральний верх, прямий денім і кольоровий акцент.',
    core: ids('blazer tee jeans'), supporting: ids('loafers bag'), outfits: ['demo-coffee'],
    candidates: [], missing: ''
  }],
  purchases: { budgetEUR: null, records: {} },
  'local-wardrobe': [], 'reference-sources': []
};

await mkdir('data', { recursive: true });
await Promise.all(Object.entries(data).map(([name, value]) => writeFile(
  `data/${name}.json`, JSON.stringify(value, null, 2) + '\n'
)));
