// O topo tem de ficar completo logo no primeiro desenho, para não piscar ao mudar de página.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { prepararTopo, pedirCedo } from '../prerender-topo.mjs';

const ler = (f) => readFileSync(f, 'utf8');
const paginas = execSync("git ls-files --cached --others --exclude-standard '*.html'", { encoding: 'utf8' }).trim().split('\n').filter(existsSync);
const imagens = JSON.parse(ler('config/imagens-topo.json')).paginas;
const css = execSync("git ls-files 'assets/css/*.css'", { encoding: 'utf8' }).trim().split('\n').map(ler).join('\n');
const VISUAL = /class="(?:[^"]*\s)?(?:water-hero-image|regen-hero-image|observatory-visual|water-orbit|air-orbit|soil-orbit|life-orbit|grape-stage|energy-orbit|territory-orbit|ore-orbit|digital-orbit|field-mark|living-mark)(?:\s[^"]*)?"/;
const COMPLEMENTOS = /class="(?:[^"]*\s)?(?:hero-proof|hero-guide|location-guide|hero-reading-bridge|vineyard-reading-bridge)(?:\s[^"]*)?"/;

function bloco(html, abertura) {
  const etiquetas = new RegExp(`<(/?)${abertura[1]}(?![\\w-])[^>]*>`, 'g');
  etiquetas.lastIndex = abertura.index;
  let nivel = 0;
  for (let m; (m = etiquetas.exec(html));) { nivel += m[1] ? -1 : 1; if (!nivel) return html.slice(abertura.index, etiquetas.lastIndex); }
  return '';
}

let comBanner = 0;
for (const pagina of paginas) {
  const html = ler(pagina);
  if (html.includes('biocultura-i18n-runtime')) assert(html.includes('biocultura-alignment.css'), `${pagina}: a folha de alinhamento tem de estar no HTML (carregada depois, faz o topo descer)`);
}
for (const pagina of paginas) {
  const html = ler(pagina);
  const folha = html.indexOf('biocultura-hero-system.css'), runtime = html.search(/<script[^>]*biocultura-i18n-runtime\.js/);
  if (runtime >= 0) assert(folha >= 0 && folha < runtime, `${pagina}: a folha dos topos tem de estar no HTML antes do runtime`);
  const abertura = /<(section|div|header)\b[^>]*\sclass="(?:[^"]*\s)?(?:hero|water-hero|regen-hero|observatory-hero)(?:\s[^"]*)?"[^>]*>/.exec(html);
  if (!abertura) continue;
  const topo = bloco(html, abertura);
  if (!VISUAL.test(topo)) continue;
  comBanner++;
  assert(abertura[0].includes('bio-banner-hero'), `${pagina}: o topo tem de trazer a classe bio-banner-hero no HTML`);
  assert(!COMPLEMENTOS.test(topo), `${pagina}: o texto de apresentação fica a seguir ao topo, em div.bio-hero-followup`);
  const imagem = imagens[pagina];
  assert(imagem, `${pagina}: falta a imagem do círculo em config/imagens-topo.json`);
  assert(existsSync(imagem.slice(1)), `${pagina}: não existe ${imagem}`);
  assert(css.includes(imagem) || html.includes(imagem), `${pagina}: ${imagem} é pedida cedo mas nenhuma regra a desenha`);
  assert(statSync(imagem.slice(1)).size < 200_000, `${pagina}: ${imagem} é pesada demais para o círculo (usar 560 px)`);
}
assert(comBanner >= 40, `esperava pelo menos 40 topos, encontrei ${comBanner}`);
for (const pagina of Object.keys(imagens)) assert(existsSync(pagina), `config/imagens-topo.json refere uma página que não existe: ${pagina}`);

const exemplo = '<html><head><link rel="stylesheet" href="/assets/css/main.css?v=4"></head><body><section class="hero bio-banner-hero"><div><h1>Água.</h1></div><div class="water-orbit"></div></section></body></html>';
const pronto = pedirCedo(prepararTopo(exemplo, {}, { 'Água.': 'Water.' }), '/images/topo/agua.webp');
assert(pronto.indexOf('as="image"') < pronto.indexOf('rel="stylesheet"'), 'a imagem é pedida antes das folhas de estilos');
assert(pronto.includes('rel="expect"') && pronto.indexOf('Water.') < pronto.indexOf('id="bio-topo-fim"'), 'a tradução do topo corre antes de ele ser mostrado');
const logotipo = /class="bio-brand-mark" src="([^"]+)"/.exec(ler('sidebar-content.html'))?.[1];
assert(logotipo && pronto.includes(`href="${logotipo}" as="image"`), 'o logótipo da barra lateral é pedido cedo, com o mesmo endereço');
console.log(`Topos validados em ${comBanner} páginas: completos no primeiro desenho.`);
