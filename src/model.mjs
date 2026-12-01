import { readFile, readdir } from 'node:fs/promises';

export const read = async name => JSON.parse(await readFile(`data/${name}.json`, 'utf8'));
export function modelLabels(t) {
  const seasons = { spring:t('Spring', 'Весна'), summer:t('Summer', 'Літо'), fall:t('Fall', 'Осінь'), winter:t('Winter', 'Зима') };
  const groups = {
    outer:t('Outerwear', 'Верхній одяг'), blazer:t('Blazers', 'Жакети'), knit:t('Knitwear', 'Трикотаж'), shirt:t('Shirts and blouses', 'Сорочки й блузи'),
    tee:t('T-shirts', 'Футболки'), top:t('Tops and bodysuits', 'Топи й боді'), jeans:t('Jeans', 'Джинси'), tailored:t('Dress and casual trousers', 'Класичні та повсякденні брюки'),
    jogger:t('Joggers and leggings', 'Спортивні штани'), skirt:t('Skirts', 'Спідниці'), shorts:t('Shorts', 'Шорти'), dress:t('Dresses and sets', 'Сукні й комплекти'),
    shoe:t('Footwear', 'Взуття'), bag:t('Bags', 'Сумки'), acc:t('Accessories', 'Аксесуари'), active:t('Activewear and swimwear', 'Спортивний і пляжний одяг'), home:t('Loungewear and underwear', 'Домашній одяг і білизна')
  };
  const styles = { CORE:t('Core', 'Основа'), POTENTIAL:t('Potential', 'Потенціал'), CASUAL:t('Casual', 'Неформальне'), REVIEW:t('Try on and review', 'Приміряти й оцінити') };
  const occasions = { everyday:t('Everyday', 'Щодня'), travel:t('City and travel', 'Місто й подорожі'), feminine:t('Evenings and dates', 'Вечері й побачення'), scandi:t('Scandinavian style', 'Скандинавський шик'), warm:t('Spring and summer', 'Весна й літо') };
  const colors = {
    white:[t('white', 'білий'),'#f9f8f4'], cream:[t('cream', 'кремовий'),'#f1e7cf'], beige:[t('beige', 'бежевий'),'#cdb99c'], brown:[t('brown', 'коричневий'),'#795241'],
    black:[t('black', 'чорний'),'#272527'], gray:[t('gray', 'сірий'),'#66686b'], lightGray:[t('light gray', 'світло-сірий'),'#bfc0c2'],
    blue:[t('blue', 'синій'),'#54728d'], lightBlue:[t('light blue', 'блакитний'),'#b5ccd9'], navy:[t('navy', 'темно-синій'),'#24364d'],
    green:[t('green', 'зелений'),'#497256'], olive:[t('olive', 'оливковий'),'#72734d'], yellow:[t('yellow', 'жовтий'),'#e9cc77'],
    red:[t('red', 'червоний'),'#a84642'], wine:[t('burgundy', 'бордовий'),'#703545'], pink:[t('pink', 'рожевий'),'#cb98a6'], lightPurple:[t('lilac', 'бузковий'),'#b3a1c8'],
    orange:[t('orange', 'помаранчевий'),'#cd7549'], turquoise:[t('turquoise', 'бірюзовий'),'#36958c'], silver:[t('silver', 'сріблястий'),'#aeb5b9'], gold:[t('gold', 'золотистий'),'#baa069']
  };
  return { seasons, groups, styles, occasions, colors };
}

const categoryGroups = {
  outer:['coat','jacket','vest'], blazer:['blazer'], knit:['knitwear','cardigan','sweater'],
  shirt:['shirt','blouse'], tee:['tshirt','polo'], top:['top','bodysuit','long-sleeve'],
  jeans:['jeans'], tailored:['trouser','suit'], jogger:['sweatpants','leggings'],
  skirt:['skirt','mini-skirt','maxi-skirt'], shorts:['shorts'], dress:['dress','jumpsuit','mini-dress','maxi-dress'],
  shoe:['boot','ankle-boot','heels','sandal','flat-shoes','sneaker','loafer','pumps','lace-up','outdoor-shoes'],
  bag:['bag','backpack'], acc:['hat','cap','scarf','sunglasses','belt','jewelry','headscarf','watch','gloves','tie','miscellaneous','earring','ring','necklace','bracelet','beanie','hair-accessory','beret','eyeglasses','bowtie'],
  active:['hoodie','sportswear','swimwear'], home:['bra','underwear','undershirt','nightwear','slippers','socks','tights']
};
export const groupFor = category => Object.keys(categoryGroups).find(group => categoryGroups[group].includes(category));
export const byId = (items, key) => new Map(items.map(item => [item[key], item]));
export const footwear = item => item?.slot === 'footwear';
export const allowedSeason = (item, season) => !item.seasons?.length || item.seasons.includes(season);

export async function assets() {
  const files = await readdir('assets/wardrobe').catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  return new Map(files.flatMap(file => {
    const match = file.match(/^([a-zA-Z0-9_-]+)\.(png|webp|jpe?g)$/i);
    return match ? [[match[1], `assets/wardrobe/${file}`]] : [];
  }));
}
