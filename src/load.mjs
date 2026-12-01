import { readdir } from 'node:fs/promises';
import { assets, byId, groupFor, read } from './model.mjs';
import { loadSeasonal, outfitSuggestions } from './seasonal.mjs';

export async function loadBook(readData = read) {
  const [wardrobe, overrides, audit, outfits, feedback, profile, palette, shopping, images, seasonal, pinterest, winter] = await Promise.all([
    ...['wardrobe','overrides','audit','outfits','feedback','profile','palette','shopping'].map(readData),
    assets(),loadSeasonal(readData),readData("pinterest"),readData("winter")
  ]);
  const duplicates = new Map(Object.entries(overrides).filter(([,item])=>item.duplicateOf).map(([id,item])=>[id,item.duplicateOf]));
  const pieces = [...wardrobe.pieces,...seasonal.localPieces.filter(item=>!item.fitsId)]
    .filter(item=>!duplicates.has(item.pieceId)).map(item => {
    const { note, ...override } = overrides[item.pieceId] ?? {};
    const review = audit[item.pieceId] ?? item.review;
    const group = override.group ?? groupFor(item.category);
    return { ...item, ...override, group, note, image: images.get(item.pieceId) ?? null, review };
  });
  const moodboards = await Promise.all(profile.moodboards.map(async mood => {
    const folder = `references/${mood.id}`;
    const edited = `assets/moodboard/${mood.id}`;
    const listing = async dir => (await readdir(dir).catch(error => {
      if (error.code === 'ENOENT') return [];
      throw error;
    })).filter(file => /\.(png|jpe?g|webp|avif)$/i.test(file)).sort().map(file => `${dir}/${file}`);
    const crops = await listing(edited);
    const pins = mood.id==='pinterest' ? pinterest.pins.filter(p=>p.reviewed&&p.image&&!p.duplicateOf) : [];
    const featureIndices=[9,13,18,3,7,12];
    const featured=featureIndices.filter(i=>i<pins.length).map(i=>pins[i].displayImage??pins[i].image);
    return { ...mood, images:crops.length ? crops : featured.length ? featured : await listing(folder) };
  }));
  const itemById=byId(pieces,'pieceId');
  const outfitById=byId(outfits,'id');
  return { wardrobe, pieces, duplicates, itemById, outfits, outfitById, feedback, profile, palette, shopping, moodboards, seasonal, winter, pinterest:{...pinterest,byId:byId(pinterest.pins,'id')},
    suggestions:outfitSuggestions(shopping,outfitById,itemById,seasonal.localPieces) };
}
