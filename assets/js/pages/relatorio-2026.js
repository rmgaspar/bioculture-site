/* 2026, o primeiro ano: o texto vem no HTML; em inglês troca-se pelo data-en. Sem pedidos a serviços externos. */
(function () {
  "use strict";
  const EN = !!window.BioCultureI18n?.isEnglish || (document.documentElement.lang || "").startsWith("en");
  if (EN) {
    document.querySelectorAll("[data-en]").forEach((n) => { n.innerHTML = n.dataset.en; });
    document.querySelectorAll("[data-en-label]").forEach((n) => n.setAttribute("aria-label", n.dataset.enLabel));
    document.title = "2026, the first year — bioCulture";
  }
  const voltar = document.getElementById("relatorio26-voltar");
  const langQ = new URLSearchParams(location.search).get("lang");
  if (voltar && langQ) voltar.setAttribute("href", "/?lang=" + encodeURIComponent(langQ));
  const barraFixa = () => { const el = document.createElement("script"); el.src = "/assets/js/biocultura-sticky-nav.js?v=25"; document.body.appendChild(el); };
  fetch("/sidebar-content.html?v=28").then((r) => (r.ok ? r.text() : "")).then((h) => { const sb = document.getElementById("sidebar"); if (h && sb) sb.innerHTML = h; }).catch(() => {}).finally(barraFixa);
})();
