/* «O que está a melhorar»: sinais positivos com fonte e com o que ainda falta.
   Cada página tem <section data-sinais="tema">; o conteúdo está em data/sinais-positivos.json. */
(() => {
  const boxes = document.querySelectorAll("[data-sinais]");
  if (!boxes.length) return;
  const EN = !!window.BioCultureI18n?.isEnglish || (document.documentElement.lang || "").startsWith("en");
  const tr = (pt, en) => (EN ? en : pt);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = (o, k) => (EN ? o[k + "_en"] || o[k] : o[k]);

  const card = (s) => `<article class="sinal">
    <small>${esc(L(s, "etiqueta"))}</small>
    <strong class="sinal-num">${esc(L(s, "num"))}</strong>
    <h3>${esc(L(s, "titulo"))}</h3>
    <p>${esc(L(s, "texto"))}</p>
    <p class="sinal-falta"><b>${tr("O que ainda falta:", "Still to do:")}</b> ${esc(L(s, "falta"))}</p>
    <p class="sinal-fontes">${tr("Fonte", "Source")}: ${s.fontes.map((f) => `<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.n)}</a>`).join(" · ")}</p>
  </article>`;

  fetch("/data/sinais-positivos.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((d) => {
      const date = new Intl.DateTimeFormat(EN ? "en-GB" : "pt-PT", { day: "numeric", month: "long", year: "numeric" }).format(new Date(d.atualizado + "T12:00:00"));
      boxes.forEach((box) => {
        const list = (d.paginas[box.dataset.sinais] || []).map((id) => d.itens[id]).filter(Boolean);
        if (!list.length) return;
        box.innerHTML = `<header class="sinais-head">
            <span class="sinais-eyebrow">${tr("Sinais de esperança", "Signs of hope")}</span>
            <h2>${tr("O que está a melhorar", "What is getting better")}</h2>
            <p>${tr("Há coisas que estão a resultar. Cada uma vem com a fonte e com o que ainda falta fazer. Situação a ", "Some things are working. Each comes with its source and with what is still left to do. Status at ")}${esc(date)}.</p>
          </header>
          <div class="sinais-grelha" data-n="${list.length}">${list.map(card).join("")}</div>`;
      });
    })
    .catch((e) => console.warn("sinais positivos", e));
})();
