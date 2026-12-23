import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
// Derived data from the full species inventory (data/especies_master.json), so pages load only what they show:
//  - data/especies-indice.json: slim records for the catalogue, search and cross-links.
//  - data/especies/b<N>.json: full records grouped in hash buckets; a species page loads a single bucket.
//  - data/especies-encontro.json: ids eligible for the daily "encounter" on the home page.
//  - data/crops-global-summary.json: only the metadata of the (large) global crops catalogue.
export const BUCKETS = 64;
// Must match the browser implementation in assets/js/biocultura-i18n-runtime.js (BioCulturaSpecies.bucket).
export function bucket(id) {
  let hash = 0x811c9dc5;
  const text = String(id).normalize('NFC');
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash % BUCKETS;
}

const master = JSON.parse(readFileSync('data/especies_master.json', 'utf8'));
// Síntese em inglês: cada frase portuguesa tem a sua tradução em data/especies-frases-en.json (feita à mão ou por
// modelo, para as frases formulaicas) ou já está nos dicionários gerais. Quando todas as frases de uma síntese têm
// tradução, o registo ganha `sintese_en`, e as páginas usam-na em inglês sem carregar dicionários de milhares de frases.
const phrasesEn = JSON.parse(readFileSync('data/especies-frases-en.json', 'utf8'));
const dictEn = {
  ...JSON.parse(readFileSync('assets/lang/auto/en.json', 'utf8')),
  ...JSON.parse(readFileSync('assets/lang/display/en.json', 'utf8')),
};
const splitSentences = (text) => String(text).trim().split(/(?<=\.)\s+(?=[A-ZÀ-Ý])/);
for (const record of Object.values(master)) {
  const text = String(record.sintese || '').trim();
  if (!text || text === '-') continue;
  const parts = splitSentences(text).map(part => phrasesEn[part.trim()] ?? dictEn[part.trim()]);
  if (parts.every(part => typeof part === 'string' && part)) record.sintese_en = parts.join(' ');
}
// Aviso de saúde: as fichas cujo resumo fala de usos medicinais ou em infusão ganham `aviso_medicinal`,
// e as páginas mostram um aviso junto ao texto.
const healthHint = /medicin|medicamento|terapêut|diurétic|laxant|anti-?inflamat|antioxid|antimicrob|calmante|infus(?:ão|ões)|(?<!\p{L})chá(?!\p{L})/iu;
for (const record of Object.values(master)) {
  if (healthHint.test(String(record.sintese || ''))) record.aviso_medicinal = true;
}
// Aviso nos cogumelos: todos os fungos menos os líquenes e os microscópicos (ferrugens, oídios, bolores),
// porque o risco de confundir espécies não depende de a ficha falar em consumo.
const genus = (record) => String(record.nome_cientifico || record.nome || '').split(' ')[0];
const microFungi = new Set(['Boeremia', 'Chaetosphaerella', 'Coleosporium', 'Engyodontium', 'Entomophaga', 'Entomophthora',
  'Erysiphe', 'Golovinomyces', 'Hormiscium', 'Hydropisphaera', 'Laurobasidium', 'Leptotrochila', 'Melampsora', 'Microstroma',
  'Neocercosporidium', 'Phragmidium', 'Podosphaera', 'Polythrincium', 'Puccinia', 'Ramularia', 'Stilbella', 'Taphrina',
  'Trichoderma', 'Uromyces', 'Ustilago', 'Venturia']);
const fungi = Object.values(master).filter((record) => record.grupo === 'Fungi');
const lichenGenera = new Set(fungi.filter((record) => /l[íi]quen|liqueniz|liquénic/i.test(String(record.sintese || ''))).map(genus));
for (const record of fungi) {
  if (!lichenGenera.has(genus(record)) && !microFungi.has(genus(record))) record.aviso_cogumelo = true;
}
const slimFields = ['nome', 'nome_en', 'outros_nomes', 'nome_cientifico', 'grupo', 'imagem', 'iucn_global', 'estatuto', 'invasora'];
// Registos juntos num só (mesma espécie): o identificador antigo continua a abrir a ficha que ficou.
const alias = JSON.parse(readFileSync('data/especies-alias.json', 'utf8'));
const index = {};
const buckets = Array.from({ length: BUCKETS }, () => ({}));
for (const [id, record] of Object.entries(master)) {
  index[id] = Object.fromEntries(slimFields.filter(key => record[key] !== undefined).map(key => [key, record[key]]));
  buckets[bucket(id)][id] = record;
}
for (const [old, kept] of Object.entries(alias)) {
  if (master[old] || !master[kept]) throw new Error(`especies-alias: ${old} -> ${kept}`);
  buckets[bucket(old)][old] = { ...master[kept], canonico: kept };
}
writeFileSync('data/especies-indice.json', JSON.stringify(index));
rmSync('data/especies', { recursive: true, force: true });
mkdirSync('data/especies', { recursive: true });
buckets.forEach((rows, number) => writeFileSync(`data/especies/b${number}.json`, JSON.stringify(rows)));

// Same eligibility rules the home page applied to the whole inventory: a real synthesis, not a repeated name.
const dashTitle = /—| - /;
const englishHint = /\b(the|is a|species of|found in|native to|belongs to)\b/i;
const ptAccent = /[àáâãçéêíóôõú]/i;
const translated = new Set([
  ...Object.keys(JSON.parse(readFileSync('assets/lang/auto/en.json', 'utf8'))),
  ...Object.keys(JSON.parse(readFileSync('assets/lang/display/en.json', 'utf8'))),
]);
const sentences = (text) => String(text).trim().split(/(?<=\.)\s+(?=[A-ZÀ-Ý])/);
const portuguese = [], english = [];
for (const [id, x] of Object.entries(master)) {
  const nome = String(x.nome || ''), sintese = String(x.sintese || '').trim();
  if (dashTitle.test(nome)) continue;
  if (!sintese || sintese === '-' || sintese.length < 100) continue;
  if (sintese.startsWith(nome)) continue;
  const rawEnglish = englishHint.test(sintese) && !ptAccent.test(sintese);
  if (!rawEnglish) portuguese.push(id);
  // In English a record qualifies when its text is already English or every sentence has a translation.
  if (rawEnglish || x.sintese_en) english.push(id);
}
writeFileSync('data/especies-encontro.json', JSON.stringify({ pt: portuguese, en: english }));

const crops = JSON.parse(readFileSync('data/crops-global-catalogue.json', 'utf8'));
writeFileSync('data/crops-global-summary.json', JSON.stringify({ meta: crops.meta }));
console.log(`Espécies: ${Object.keys(master).length} registos, índice + ${BUCKETS} blocos, ${portuguese.length} (PT) e ${english.length} (EN) para o encontro do dia.`);
