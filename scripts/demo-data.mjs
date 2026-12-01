import { modelLabels } from '../src/model.mjs';
import { translator } from '../src/language.js';

export function demoData(language) {
  const t = translator(language);
  const { colors } = modelLabels(t);

  const allSeasons = ['spring', 'summer', 'fall', 'winter'];
  const transitional = ['spring', 'fall'];
  const pieces = [
    ['jacket', t('Chocolate jacket', 'Шоколадна куртка'), 'jacket', 'outerwear', 'brown', 4, ['fall', 'winter']],
    ['blazer', t('Gray blazer', 'Сірий жакет'), 'blazer', 'outerwear', 'gray', 3, transitional],
    ['jeans', t('Straight-leg blue jeans', 'Прямі сині джинси'), 'jeans', 'bottom', 'blue', 3, allSeasons],
    ['tee', t('Cream T-shirt', 'Кремова футболка'), 'tshirt', 'top', 'cream', 1, allSeasons],
    ['bag', t('Burgundy bag', 'Бордова сумка'), 'bag', 'bag', 'wine', 1, allSeasons],
    ['sweater', t('Knit sweater', 'Трикотажний светр'), 'sweater', 'top', 'cream', 4, ['spring', 'fall', 'winter']],
    ['trousers', t('Charcoal trousers', 'Графітові брюки'), 'trouser', 'bottom', 'gray', 3, allSeasons],
    ['sneakers', t('Cream sneakers', 'Кремові кеди'), 'sneaker', 'footwear', 'cream', 2, ['spring', 'summer', 'fall']],
    ['loafers', t('Dark loafers', 'Темні лофери'), 'loafer', 'footwear', 'black', 2, transitional],
    ['boots', t('Chocolate boots', 'Шоколадні черевики'), 'boot', 'footwear', 'brown', 4, ['fall', 'winter']]
  ].map(([id, name, category, slot, color, warmth, seasons]) => ({
    pieceId: 'demo-' + id, name, category, slot, colors: [color], warmth, seasons,
    review: { classification: 'CORE', seasons, partners: [], notes: t('A piece from the fictional demo wardrobe.', 'Річ із вигаданого демонстраційного гардероба.') }
  }));
  const ids = names => names.split(' ').map(name => 'demo-' + name);
  const outfits = [
    ['coffee', t('Coffee in the city', 'Кава в місті'), 'everyday', 'blazer tee jeans loafers bag', 'gray cream blue wine'],
    ['gallery', t('Evening at the gallery', 'Вечір у галереї'), 'feminine', 'jacket sweater trousers boots bag', 'brown cream gray wine'],
    ['weekend', t('Weekend on foot', 'Вихідні пішки'), 'travel', 'sweater tee jeans sneakers', 'cream blue'],
    ['studio', t('Studio day', 'День у студії'), 'everyday', 'blazer sweater trousers loafers', 'gray cream black'],
    ['market', t('Saturday market', 'Суботній ринок'), 'travel', 'jacket tee jeans boots bag', 'brown cream blue wine'],
    ['sun', t('Sunny day', 'Сонячний день'), 'warm', 'tee trousers sneakers bag', 'cream gray wine']
  ].map(([id, name, group, parts, tones]) => ({
    id: 'demo-' + id, name, group, pieceIds: ids(parts), tones: tones.split(' '),
    seasons: id === 'sun' ? ['summer'] : id === 'gallery' || id === 'market' ? ['fall'] : transitional,
    occasion: { everyday: t('Everyday errands', 'Повсякденні справи'), feminine: t('Evening plans', 'Вечірня зустріч'), travel: t('Walk around town', 'Прогулянка містом'), warm: t('Leisure', 'Відпочинок') }[group],
    weather: id === 'sun' ? t('Warm, dry weather', 'Тепла суха погода') : t('Mild, dry weather', 'М’яка суха погода'),
    instructions: t('Build around a neutral base. Add contrast with color or texture.', 'Побудуй образ навколо нейтральної основи. Додай контраст кольором або фактурою.')
  }));
  const boards = [
    ['profile', t('Demo wardrobe', 'Демонстраційний гардероб'), t('A capsule of everyday pieces for the city.', 'Капсула повсякденних речей для міста.')],
    ['shape', t('Silhouettes', 'Силуети'), t('Pair a straight cut with a structured top.', 'Поєднуй прямий крій зі структурованим верхом.')],
    ['colour', t('Color', 'Колір'), t('Repeat one accent in your bag or shoes.', 'Повтори один акцент у сумці або взутті.')],
    ['dna', t('Key styling pieces', 'Візуальні опори'), t('Denim, knitwear, and warm neutrals.', 'Денім, трикотаж і теплі нейтральні кольори.')],
    ['formulas', t('Outfit formulas', 'Робочі формули'), t('A blazer, a simple T-shirt, and straight-leg jeans.', 'Жакет, проста футболка і прямі джинси.')],
    ['checklist', t('Before you head out', 'Перед виходом'), t('Check the weather, the occasion, and how far you’ll walk.', 'Звір погоду, нагоду й довжину маршруту.')]
  ].map(([id, title, intro]) => ({ id, title, intro, entries: [], pieces: ids('blazer jeans bag') }));
  return {
    wardrobe: { exportedOn: '2025-01-01', pieces, savedOutfits: [], lists: [] },
    overrides: {}, audit: {}, outfits, feedback: {},
    profile: {
      edition: t('Portfolio demo', 'Демо для портфоліо'), subtitle: t('Demo lookbook', 'Демонстраційний лукбук'),
      lead: t('A fictional wardrobe with example outfits for the city.', 'Вигаданий гардероб і приклади образів для міста.'),
      coverPieces: ids('jacket jeans bag'), corePieces: ids('blazer tee jeans sneakers sweater bag'),
      boards, moodboards: []
    },
    palette: { tones: colors, neutrals: ['cream', 'gray', 'brown', 'black'], accents: ['wine', 'blue'], combinations: [['cream', 'blue'], ['gray', 'wine'], ['cream', 'brown']] },
    shopping: [{
      id: 'demo-scarf', title: t('Wool scarf', 'Вовняний шарф'), color: t('Gray', 'Сірий'), shape: t('Rectangular', 'Прямокутний'), material: t('Wool', 'Вовна'),
      purpose: t('A warm extra layer for cooler days.', 'Теплий додатковий шар для прохолодних днів.'), avoid: t('Check how the material feels.', 'Перевір комфорт матеріалу.'),
      category: 'acc', status: 'OPTIONAL', tier: 'accent', seasons: ['fall', 'winter'],
      referenceItemIds: [], partners: ids('jacket sweater'), boards: ['demo-gallery'], replaceIds: []
    }],
    pinterest: { pins: [], collection: { collectionUrl: '#pin-findings', name: t('demo', 'демо') }, findings: [] },
    winter: { intro: t('Warm pieces for dry weather.', 'Теплий одяг для сухої погоди.'), highlights: ids('jacket sweater boots'), groups: [], verify: t('Check the temperature and what the ground is like.', 'Звір температуру й стан покриття.') },
    'lookbook-scan': [], lookbooks: [], 'lookbook-items': [], 'lookbook-matches': [], 'lookbook-formulas': [],
    capsules: [{
      id: 'demo-city', title: t('City capsule', 'Міська капсула'), status: 'wearable', occasions: t('Everyday outings', 'Повсякденні виходи'),
      tones: ['cream', 'blue', 'wine'], formula: t('A neutral top, straight-leg denim, and a pop of color.', 'Нейтральний верх, прямий денім і кольоровий акцент.'),
      core: ids('blazer tee jeans'), supporting: ids('loafers bag'), outfits: ['demo-coffee'],
      candidates: [], missing: ''
    }],
    purchases: { budgetEUR: null, records: {} },
    'local-wardrobe': [], 'reference-sources': []
  };
}
