import { readFile, readdir } from 'node:fs/promises';

export const read = async name => JSON.parse(await readFile(`data/${name}.json`, 'utf8'));
export const seasons = { spring:'Весна', summer:'Літо', fall:'Осінь', winter:'Зима' };
export const groups = {
  outer:'Верхній одяг', blazer:'Жакети', knit:'Трикотаж', shirt:'Сорочки й блузи',
  tee:'Футболки', top:'Топи й боді', jeans:'Джинси', tailored:'Класичні та повсякденні брюки',
  jogger:'Спортивні штани', skirt:'Спідниці', shorts:'Шорти', dress:'Сукні й комплекти',
  shoe:'Взуття', bag:'Сумки', acc:'Аксесуари', active:'Спортивний і пляжний одяг', home:'Домашній одяг і білизна'
};
export const styles = { CORE:'Основа', POTENTIAL:'Потенціал', CASUAL:'Неформальне', REVIEW:'Приміряти й оцінити' };
export const occasions = { everyday:'Щодня', travel:'Місто й подорожі', feminine:'Вечері й побачення', scandi:'Скандинавський шик', warm:'Весна й літо' };
export const colors = {
  white:['білий','#f9f8f4'], cream:['кремовий','#f1e7cf'], beige:['бежевий','#cdb99c'], brown:['коричневий','#795241'],
  black:['чорний','#272527'], gray:['сірий','#66686b'], lightGray:['світло-сірий','#bfc0c2'],
  blue:['синій','#54728d'], lightBlue:['блакитний','#b5ccd9'], navy:['темно-синій','#24364d'],
  green:['зелений','#497256'], olive:['оливковий','#72734d'], yellow:['жовтий','#e9cc77'],
  red:['червоний','#a84642'], wine:['бордовий','#703545'], pink:['рожевий','#cb98a6'], lightPurple:['бузковий','#b3a1c8'],
  orange:['помаранчевий','#cd7549'], turquoise:['бірюзовий','#36958c'], silver:['сріблястий','#aeb5b9'], gold:['золотистий','#baa069']
};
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
