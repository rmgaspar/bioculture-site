/* «O que está a melhorar»: sinais positivos com fonte e com o que ainda falta.
   Cada página tem <section data-sinais="tema">; o conteúdo está em data/sinais-positivos.json. */
(() => {
  const boxes = document.querySelectorAll("[data-sinais]");
  if (!boxes.length) return;
  const EN = !!window.BioCultureI18n?.isEnglish || (document.documentElement.lang || "").startsWith("en");
  const tr = (pt, en) => (EN ? en : pt);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = (o, k) => (EN ? o[k + "_en"] || o[k] : o[k]);
  const FONTES_EN = { "UICN": "IUCN", "OMM": "WMO", "ONU News": "UN News", "Governo de Portugal": "Government of Portugal", "Área protegida": "Protected area",
    "Agência Europeia do Ambiente": "European Environment Agency", "Convenção das Espécies Migradoras (ONU)": "Convention on Migratory Species (UN)", "Convenção sobre as Zonas Húmidas": "Convention on Wetlands" };
  const fonte = (n) => (EN ? FONTES_EN[n] || n : n);

  const foto = (f) => f ? `<figure class="sinal-foto" data-no-signature${f.foco ? ` style="--foco:${esc(f.foco)}"` : ""}>
    <img src="${esc(f.src)}" alt="${esc(L(f, "alt"))}" width="${esc(f.w)}" height="${esc(f.h)}" loading="lazy" decoding="async">
    ${L(f, "local") ? `<figcaption>${esc(L(f, "local"))}</figcaption>` : ""}
  </figure>` : "";
  const credito = (f) => f ? `<p><span>${tr("Foto", "Photo")}</span><em>${esc(f.autor)} · ${f.licenca_url ? `<a href="${esc(f.licenca_url)}" target="_blank" rel="noopener noreferrer">${esc(f.licenca)}</a>` : esc(f.licenca)} · <a href="${esc(f.pagina)}" target="_blank" rel="noopener noreferrer" title="Wikimedia Commons">Commons</a></em></p>` : "";

  const card = (s, rotulo) => `<article class="sinal">
    ${foto(s.foto)}
    <small>${esc(L(s, "etiqueta"))}</small>
    <strong class="sinal-num">${esc(L(s, "num"))}</strong>
    <h3>${esc(L(s, "titulo"))}</h3>
    <p class="sinal-texto">${esc(L(s, "texto"))}</p>
    <div class="sinal-falta"><b>${esc(String(rotulo).replace(/:\s*$/, ""))}</b><p>${esc(L(s, "falta"))}</p></div>
    <footer class="sinal-meta">
        <p><span>${tr("Fonte", "Source")}</span><em>${s.fontes.map((f) => `<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(fonte(f.n))}</a>`).join(" · ")}</em></p>
        ${credito(s.foto)}
      </footer>
  </article>`;

  fetch("/data/sinais-positivos.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((d) => {
      const date = new Intl.DateTimeFormat(EN ? "en-GB" : "pt-PT", { day: "numeric", month: "long", year: "numeric" }).format(new Date(d.atualizado + "T12:00:00"));
      boxes.forEach((box) => {
        const list = (d.paginas[box.dataset.sinais] || []).map((id) => d.itens[id]).filter(Boolean);
        if (!list.length) return;
        const h = d.cabecalhos?.[box.dataset.sinais];
        if (h?.tom) box.dataset.tom = h.tom;
        const olho = h ? L(h, "olho") : tr("Sinais de esperança", "Signs of hope");
        const titulo = h ? L(h, "titulo") : tr("O que está a melhorar", "What is getting better");
        const intro = h ? L(h, "intro") : tr("Há coisas que estão a resultar. Cada uma vem com a fonte e com o que ainda falta fazer.", "Some things are working. Each comes with its source and with what is still left to do.");
        const rotulo = h ? L(h, "rotulo") : tr("O que ainda falta:", "Still to do:");
        box.innerHTML = `<header class="sinais-head">
            <span class="sinais-eyebrow">${esc(olho)}</span>
            <h2>${esc(titulo)}</h2>
            <p>${esc(intro)}</p>
            <time class="sinais-data" datetime="${esc(d.atualizado)}">${tr("Situação a ", "Status at ")}${esc(date)}</time>
          </header>
          <div class="sinais-grelha" data-n="${list.length}">${list.map((s) => card(s, rotulo)).join("")}</div>`;
      });
    })
    .catch((e) => console.warn("sinais positivos", e));
})();
