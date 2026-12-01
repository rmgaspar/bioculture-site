// Prepara o topo de cada página para ser desenhado completo logo à primeira, sem piscar ao navegar:
//  - escreve no HTML o crédito da fotografia (o capitulo-fotos.js só o volta a escrever noutras línguas);
//  - pede ao navegador que só mostre a página quando o topo já estiver lido (rel="expect");
//  - pede logo no início os tipos de letra e a imagem do círculo (config/imagens-topo.json);
//  - em inglês, traduz o topo antes de ele ser desenhado (o resto da página é traduzido pelo runtime).
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// O mesmo texto que o capitulo-fotos.js compõe.
function legenda(f, lingua) {
  const nomeLicenca = lingua === "en" ? (f.licenca_en || f.licenca) : f.licenca;
  const licenca = f.licenca_url ? `<a href="${esc(f.licenca_url)}" target="_blank" rel="noopener">${esc(nomeLicenca)}</a>` : esc(nomeLicenca);
  return `${esc(f.legenda[lingua] || f.legenda.pt)} <span class="credito">${lingua === "en" ? "Photo" : "Foto"}: ${esc(f.autor)} · ${licenca} · <a href="${esc(f.pagina)}" target="_blank" rel="noopener">Wikimedia Commons</a></span>`;
}

const LETRAS = [
  "/assets/fonts/source-sans-3-latin-wght-normal.woff2",
  "/assets/fonts/source-sans-3-latin-wght-italic.woff2",
  "/assets/fonts/roboto-slab-latin-wght-normal.woff2",
  "/assets/webfonts/fa-solid-900.woff2",
];

// O mesmo endereço que está em sidebar-content.html.
const LOGOTIPO = "/images/bioculture-header-mark.png?v=3";

// Vem antes das folhas de estilos: sem isto o navegador só descobre estes ficheiros depois de as ler,
// e a letra troca (o texto salta uma linha) e o círculo aparece vazio.
export function pedirCedo(html, imagem) {
  if (!html.includes("/assets/css/main.css")) return html;
  const ligacoes = [
    ...LETRAS.map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`),
    `<link rel="preload" href="${LOGOTIPO}" as="image" fetchpriority="high">`,
    ...(imagem ? [`<link rel="preload" href="${imagem}" as="image" fetchpriority="high">`] : []),
  ].join("");
  return html.replace(/<link\b(?=[^>]*rel="stylesheet")|<link\b(?=[^>]*href="\/assets\/css\/)/, (inicio) => ligacoes + inicio);
}

function fimDoBloco(html, inicio, tag) {
  const etiquetas = new RegExp(`<(/?)${tag}(?![\\w-])[^>]*>`, "g");
  etiquetas.lastIndex = inicio;
  let nivel = 0;
  for (let m; (m = etiquetas.exec(html));) {
    nivel += m[1] ? -1 : 1;
    if (nivel === 0) return etiquetas.lastIndex;
  }
  return -1;
}

const limpar = (t) => t.replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();

// As frases do topo que existem no dicionário automático: o mesmo que o runtime usa mais tarde.
function frases(zona, dicionario) {
  const mapa = {};
  for (const [, texto] of zona.replace(/<!--[\s\S]*?-->/g, "").matchAll(/>([^<]+)</g)) {
    const chave = limpar(texto);
    if (chave && Object.hasOwn(dicionario, chave)) mapa[chave] = dicionario[chave];
  }
  return mapa;
}

// As frases do segundo dicionário (assets/lang/en.json), ligadas no HTML por data-i18n e data-i18n-html.
function chaves(zona, estruturado) {
  const mapa = {};
  for (const [, chave] of zona.matchAll(/\sdata-i18n(?:-html)?="([^"]+)"/g)) {
    const valor = chave.split(".").reduce((v, parte) => v?.[parte], estruturado);
    if (typeof valor === "string") mapa[chave] = valor;
  }
  return mapa;
}

// Corre enquanto a página é lida, antes do primeiro desenho. Não usar sintaxe recente: vai tal e qual para o HTML.
function traduzirTopo(mapa, credito, porChave) {
  if (document.documentElement.lang !== "en") return;
  var topo = document.querySelector("#main .bio-banner-hero");
  if (!topo) return;
  var depois = topo.nextElementSibling;
  [topo, depois && depois.classList.contains("bio-hero-followup") ? depois : null].forEach(function (zona) {
    if (!zona) return;
    zona.querySelectorAll("[data-en]").forEach(function (el) { el.innerHTML = el.getAttribute("data-en"); });
    zona.querySelectorAll("[data-en-label]").forEach(function (el) { el.setAttribute("aria-label", el.getAttribute("data-en-label")); });
    zona.querySelectorAll("[data-i18n]").forEach(function (el) { var v = porChave[el.getAttribute("data-i18n")]; if (v !== undefined) el.textContent = v; });
    zona.querySelectorAll("[data-i18n-html]").forEach(function (el) { var v = porChave[el.getAttribute("data-i18n-html")]; if (v !== undefined) el.innerHTML = v; });
    var textos = document.createTreeWalker(zona, NodeFilter.SHOW_TEXT), no;
    while ((no = textos.nextNode())) {
      if (no.parentElement.closest("[data-no-translate]")) continue;
      var chave = no.nodeValue.replace(/\s+/g, " ").trim();
      if (Object.prototype.hasOwnProperty.call(mapa, chave)) no.nodeValue = no.nodeValue.replace(/\S(?:[\s\S]*\S)?/, function () { return mapa[chave]; });
    }
  });
  var legendaPt = credito && topo.querySelector(".foto-credito-solo[data-estatico]");
  if (legendaPt) { legendaPt.innerHTML = credito; legendaPt.removeAttribute("data-estatico"); }
}

const embutir = (v) => JSON.stringify(v).replace(/</g, "\\u003c");

export function prepararTopo(html, fotos, dicionario = {}, estruturado = {}) {
  const abertura = /<(section|div)\b[^>]*\sclass="(?:[^"]*\s)?bio-banner-hero(?:\s[^"]*)?"[^>]*>/.exec(html);
  if (!abertura) return html;
  let fim = fimDoBloco(html, abertura.index, abertura[1]);
  if (fim < 0) return html;
  const seguimento = /^\s*<div class="bio-hero-followup"/.exec(html.slice(fim));
  if (seguimento) fim = fimDoBloco(html, fim + seguimento[0].indexOf("<"), "div");
  const mapa = frases(html.slice(abertura.index, fim), dicionario);
  const porChave = chaves(html.slice(abertura.index, fim), estruturado);
  const nome = /capitulo-fotos\.js[^"]*"[^>]*\sdata-pagina="([^"]+)"/.exec(html)?.[1];
  const fotoTopo = nome && fotos[nome]?.hero;
  const ingles = fotoTopo && html.includes('data-credito-apenas') ? legenda(fotoTopo, "en") : "";
  const guiao = `<script>(${traduzirTopo})(${embutir(mapa)},${embutir(ingles)},${embutir(porChave)})</script>`;
  let saida = `${html.slice(0, fim)}${guiao}<span id="bio-topo-fim" hidden></span>${html.slice(fim)}`;
  saida = saida.replace("</head>", '<link rel="expect" href="#bio-topo-fim" blocking="render"></head>');

  if (fotoTopo) {
    saida = saida.replace(/(<div class="hero-credito"(?=[^>]*data-foto-slot="hero")(?=[^>]*data-credito-apenas)[^>]*>)\s*(<\/div>)/,
      (_, abre, fecha) => `${abre}<p class="foto-credito-solo" data-estatico>${legenda(fotoTopo, "pt")}</p>${fecha}`);
  }
  return saida;
}

export async function prerenderTopo(pasta) {
  const fotos = JSON.parse(await readFile(path.join(pasta, "data/fotos-capitulos.json"), "utf8"));
  const dicionario = JSON.parse(await readFile(path.join(pasta, "assets/lang/auto/en.json"), "utf8"));
  const estruturado = JSON.parse(await readFile(path.join(pasta, "assets/lang/en.json"), "utf8"));
  const imagens = JSON.parse(await readFile(path.join(pasta, "config/imagens-topo.json"), "utf8")).paginas;
  let paginas = 0, creditos = 0;
  async function percorrer(dir) {
    for (const entrada of await readdir(dir, { withFileTypes: true })) {
      const ficheiro = path.join(dir, entrada.name);
      if (entrada.isDirectory()) await percorrer(ficheiro);
      else if (entrada.name.endsWith(".html")) {
        const html = await readFile(ficheiro, "utf8");
        const pagina = path.relative(pasta, ficheiro).split(path.sep).join("/");
        const comTopo = prepararTopo(html, fotos, dicionario, estruturado);
        const saida = pedirCedo(comTopo, imagens[pagina]);
        if (saida !== html) await writeFile(ficheiro, saida);
        if (comTopo === html) continue;
        paginas++;
        if (saida.includes('<p class="foto-credito-solo" data-estatico>')) creditos++;
      }
    }
  }
  await percorrer(pasta);
  console.log(`Topos preparados em ${paginas} páginas (${creditos} com o crédito escrito no HTML).`);
}
