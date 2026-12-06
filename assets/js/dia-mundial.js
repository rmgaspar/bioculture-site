/* Datas a assinalar no «Em foco» da página inicial.
   Lê data/datas-assinalar.json e, pela data de Lisboa, põe no topo da lista um cartão
   «Amanhã assinala-se…» (dia anterior) ou «Hoje assinala-se…» (no próprio dia). Ao dia seguinte o cartão sai sozinho.
   Corre no navegador, por isso muda à meia-noite sem ser preciso publicar nada.
   Para experimentar: /?data=2026-12-05 (a data vem do endereço; sem o parâmetro usa a de hoje). */
(function (raiz) {
    "use strict";

    /* Dia seguinte de uma data ISO (AAAA-MM-DD), em UTC para não depender do fuso do navegador. */
    function seguinte(iso) {
        const [a, m, d] = iso.split("-").map(Number);
        const t = new Date(Date.UTC(a, m - 1, d + 1));
        return t.toISOString().slice(0, 10);
    }

    /* Escolhe as datas a mostrar: as de hoje primeiro, depois as de amanhã. */
    function escolher(datas, hoje) {
        const amanha = seguinte(hoje);
        const mmdd = (iso) => [Number(iso.slice(5, 7)), Number(iso.slice(8, 10))];
        const [hm, hd] = mmdd(hoje), [am, ad] = mmdd(amanha);
        const de = (dia, m, d) => dia.mes === m && dia.dia === d;
        return [
            ...datas.filter((x) => de(x, hm, hd)).map((x) => ({ ...x, quando: "hoje" })),
            ...datas.filter((x) => de(x, am, ad)).map((x) => ({ ...x, quando: "amanha" })),
        ];
    }

    /* Data de hoje em Lisboa (AAAA-MM-DD). */
    function hojeEmLisboa(agora) {
        return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Lisbon", year: "numeric", month: "2-digit", day: "2-digit" }).format(agora);
    }

    raiz.BioCulturaDias = { seguinte, escolher, hojeEmLisboa };
    if (typeof document === "undefined") return;

    const MESES_PT = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
    const MESES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const ingles = () => new URLSearchParams(location.search).get("lang") === "en" || !!window.BioCultureI18n?.isEnglish || document.documentElement.lang === "en";

    function cartao(x, L) {
        const t = x[L] || x.pt, en = L === "en";
        const nome = en && /^International/.test(t.nome) ? `the ${t.nome}` : t.nome; // «the International Day of…», mas «World Soil Day»
        const quando = x.quando === "hoje"
            ? (en ? `Today we mark ${nome}` : `Hoje assinala-se o ${t.nome}`)
            : (en ? `Tomorrow we mark ${nome}` : `Amanhã assinala-se o ${t.nome}`);
        const data = en ? `${x.dia} ${MESES_EN[x.mes - 1]}` : `${x.dia} de ${MESES_PT[x.mes - 1]}`;
        const id = `dia-mundial-${x.id}`;
        const el = document.createElement("article");
        el.className = "foco-item foco-dia";
        el.id = id;
        el.dataset.diaMundial = x.quando;
        el.style.setProperty("--tom", x.tom);
        el.setAttribute("aria-labelledby", `${id}-titulo`);
        el.innerHTML = `<div class="foco-foto" data-foto-slot="${esc(x.foto)}"></div>
            <div class="foco-texto">
                <span class="foco-tema">${en ? "Environmental calendar" : "Calendário ambiental"} · ${esc(data)}</span>
                <h3 id="${id}-titulo"><a href="${esc(x.pagina)}">${esc(quando)}</a></h3>
                <p>${esc(t.frase)}</p>
                <p class="foco-meta"><a href="${esc(x.pagina)}">${esc(t.ligacao)}</a></p>
            </div>
            <dl class="foco-num"><dt>${esc(t.numero)}</dt><dd>${esc(t.numero_texto)}</dd></dl>`;
        return el;
    }

    let dados = null;
    function desenhar() {
        const lista = document.querySelector("#em-foco .foco-lista");
        if (!lista || !dados) return;
        lista.querySelectorAll(":scope > .foco-dia").forEach((e) => e.remove());
        const alvo = new URLSearchParams(location.search).get("data");
        const hoje = /^\d{4}-\d{2}-\d{2}$/.test(alvo || "") ? alvo : hojeEmLisboa(new Date());
        const L = ingles() ? "en" : "pt";
        const cartoes = escolher(dados, hoje).map((x) => cartao(x, L));
        lista.prepend(...cartoes);
    }

    fetch("/data/datas-assinalar.json?v=1").then((r) => (r.ok ? r.json() : null)).then((j) => {
        dados = j?.datas || null;
        desenhar();
        // Se a língua mudar sem recarregar a página, volta a escrever os cartões.
        new MutationObserver(desenhar).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    }).catch(() => {});
})(typeof window !== "undefined" ? window : globalThis);

if (typeof module !== "undefined" && module.exports) module.exports = globalThis.BioCulturaDias;
