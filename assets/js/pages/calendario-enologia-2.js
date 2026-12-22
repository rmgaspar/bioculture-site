
            let locationsDB = [], castasDB = [], pragasDB = [], dicasDB = [], noticiasEno = [];
            let currentRegion = "Portugal",
                showAllRegional = false,
                showAllPests = false,
                visibleNews = 4,
                atlasLimit = 12,
                atlasQuickFilter = "";
            const regionOrder = [
                "Vinhos Verdes",
                "Trás-os-Montes",
                "Douro",
                "Dão",
                "Bairrada",
                "Beira Interior",
                "Lisboa",
                "Tejo",
                "Península de Setúbal",
                "Alentejo",
                "Algarve",
                "Madeira",
                "Açores",
            ];
            const concelhoVinhoMap = { "mação": "Beira Interior" };
            const regiaoVinhoMap = {
                "minho": "Vinhos Verdes",
                "douro litoral": "Vinhos Verdes",
                "trás-os-montes": "Trás-os-Montes",
                "beira alta": "Dão",
                "beira litoral": "Bairrada",
                "beira baixa": "Beira Interior",
                "centro": "Beira Interior",
                "estremadura": "Lisboa",
                "ribatejo": "Tejo",
                "oeste-e-vale-do-tejo": "Tejo",
                "alentejo": "Alentejo",
                "algarve": "Algarve",
                "madeira": "Madeira",
                "acores": "Açores",
                "açores": "Açores",
            };
            const regionIntros = {
                "Vinhos Verdes":
                    "Influência atlântica, humidade e solos frequentemente graníticos favorecem castas de elevada frescura.",
                "Douro":
                    "Encostas, calor e solos xistosos exigem gestão rigorosa da água e proteção contra erosão.",
                "Dão":
                    "Altitude, abrigo montanhoso e solos graníticos favorecem maturação equilibrada e acidez.",
                "Bairrada":
                    "A influência atlântica e os solos argilo-calcários sustentam vinhos frescos e estruturados.",
                "Beira Interior":
                    "Altitude, amplitude térmica e solos graníticos ou xistosos marcam a viticultura do interior; a realidade de cada parcela deve ser confirmada localmente.",
                "Lisboa":
                    "A proximidade do Atlântico cria diversidade de microclimas, vento e maturações moderadas.",
                "Tejo":
                    "A influência do Tejo, os terraços fluviais e as zonas mais secas criam condições vitícolas diversas.",
                "Alentejo":
                    "Calor e secura tornam essenciais a cobertura do solo, sombra e utilização eficiente da água.",
                "Madeira":
                    "Solos vulcânicos, relevo e humidade criam contrastes fortes em pequenas distâncias.",
                "Açores":
                    "Solos vulcânicos, vento e salinidade atlântica moldam uma viticultura insular singular.",
                "Portugal":
                    "Seleciona uma localidade para apresentar o contexto vitícola mais próximo.",
            };
            const practiceIds = [
                "adubo-verde",
                "composto-superficie",
                "rega-gota-a-gota",
                "sebe-viva",
                "poda-seletiva",
                "solo-sempre-com-raiz",
            ];
            const escapeHtml = (value) =>
                String(value ?? "").replace(
                    /[&<>'"]/g,
                    (char) => ({
                        "&": "&amp;",
                        "<": "&lt;",
                        ">": "&gt;",
                        "'": "&#39;",
                        '"': "&quot;",
                    }[char]),
                );
            const titleCase = (value) =>
                String(value || "").split(" ").map((word) =>
                    word.charAt(0).toUpperCase() + word.slice(1)
                ).join(" ");
            const isEn = () => !!window.BioCultureI18n?.isEnglish;
            // Texto dos dados das castas em inglês (data/castas-en.json: texto em português -> inglês). O que lá não estiver
            // fica como está e, se existir, o dicionário geral do site traduz.
            let castasEn = {};
            const TP = (value) => (typeof window !== "undefined" && isEn() && castasEn["produtividade:" + value]) || T(value);
            const T = (value) => (typeof window !== "undefined" && isEn() && castasEn[value]) || value;

           function vineVignette(c) {
                const isBranco = c.cor === "Branco";
                const origin = String(c.origem || "").toLowerCase();
                const palette = c.autoctone
                    ? "palette-native"
                    : origin.includes("portugal")
                    ? "palette-region"
                    : origin
                    ? "palette-country"
                    : "palette-documented";
                const cls = `${isBranco ? "branco" : "tinto"} ${palette} ${
                    String(c.maturacao || "").toLowerCase().includes("precoce") ? "precoce" : "tardia"
                }`;

                return `<span class="vine-vignette ${cls}" aria-hidden="true"><svg viewBox="0 0 32 32" focusable="false"><path class="vv-stem" d="M16.5 10.5V6"/><path class="vv-leaf" d="M16.5 7.2c1-2.8 3.9-4 6.8-3.3-.3 2.9-2.9 5-6.8 3.3Z"/><circle cx="11" cy="15" r="3.1"/><circle cx="17.5" cy="15" r="3.1"/><circle cx="24" cy="15" r="3.1"/><circle cx="14.2" cy="21" r="3.1"/><circle cx="20.8" cy="21" r="3.1"/><circle cx="17.5" cy="27" r="3.1"/></svg></span>`;
            }

            function grapeCard(c) {
                const soil = c.tecnico?.solo || "-";
                return `<article class="casta-card" tabindex="0" role="button" data-casta="${
                    escapeHtml(c.id)
                }" aria-label="Abrir ficha de ${escapeHtml(c.nome)}">${vineVignette(c)}<div class="casta-content"><div class="casta-top"><span class="casta-name" data-no-translate>${
                    escapeHtml(c.nome)
                }</span><span class="color-dot ${c.cor === "Branco" ? "branco" : ""}"></span></div><span class="casta-origin">${
                    escapeHtml(T(c.origem) || "-")
                } · ${escapeHtml(T(c.cor) || "-")}</span><p><strong>Solo:</strong> ${
                    escapeHtml(T(soil))
                }</p><div class="card-tags"><span class="tag">${
                    escapeHtml(T(c.maturacao) || "-")
                }</span><span class="tag">${escapeHtml(T(c.vigor) || "-")}</span></div></div></article>`;
            }

            function renderStats() {
                const regions = new Set(castasDB.flatMap((c) => c.regioes || []));
                const countries = new Set(castasDB.flatMap((c) => c.paises || []));
                const native = castasDB.filter((c) => c.autoctone).length;
                document.getElementById("stat-strip").innerHTML = [
                    [castasDB.length, "castas documentadas", "documented"],
                    [native, "castas autóctones", "native"],
                    [regions.size, "regiões vitícolas", "region"],
                    [countries.size, "países representados", "country"],
                ].map(([v, l, tone]) => `<div class="stat stat-${tone}"><strong>${v}</strong><span>${l}</span></div>`)
                    .join("");
            }

            function renderRegion(info) {
                const location = info
                    ? (info.titulo + (info.concelho ? ", " + titleCase(info.concelho) : ""))
                    : "Portugal";
                const concelho = String(info?.concelho || "").toLowerCase();
                const regiao = String(info?.regiao || "").toLowerCase();
                currentRegion = info?.regiao_vinho || concelhoVinhoMap[concelho] ||
                    regiaoVinhoMap[regiao] || "Portugal";
                document.getElementById("reg-name").textContent = location;
                document.getElementById("wine-region").textContent = currentRegion;
                document.getElementById("region-description").textContent =
                    regionIntros[currentRegion] ||
                    (isEn()
                        ? `Winegrowing heritage of ${currentRegion}, shaped by soil, climate and local practice.`
                        : `Património vitícola de ${currentRegion}, moldado pelo solo, clima e práticas locais.`);
                const regional = castasDB.filter((c) =>
                    (c.regioes || []).some((r) => r.toLowerCase() === currentRegion.toLowerCase()) &&
                    c.autoctone
                );
                const visible = showAllRegional ? regional : regional.slice(0, 4);
                document.getElementById("regional-grid").innerHTML = visible.length
                    ? visible.map(grapeCard).join("")
                    : '<div class="empty-state">Ainda não existem castas regionais comparáveis para esta localização.</div>';
                const button = document.getElementById("show-region-all");
                button.style.display = regional.length > 4 ? "inline-block" : "none";
                button.textContent = showAllRegional
                    ? (isEn() ? "Collapse" : "Recolher")
                    : (isEn() ? `Show all (${regional.length})` : `Ver todas (${regional.length})`);
            }

            function renderAtlas(reset = false) {
                if (reset) atlasLimit = 12;
                const query = document.getElementById("casta-search").value.trim().toLowerCase();
                const color = document.getElementById("color-filter").value;
                const origin = document.getElementById("origin-filter").value;
                const filtered = castasDB.filter((c) => {
                    const quick = !atlasQuickFilter ||
                        atlasQuickFilter === "autoctone" && c.autoctone ||
                        atlasQuickFilter === "precoce" && String(c.maturacao || "").toLowerCase().includes("precoce") ||
                        atlasQuickFilter === "tardia" && String(c.maturacao || "").toLowerCase().includes("tardia");
                    return quick && (!query ||
                        [c.nome, c.origem, c.tipo_vinho, ...(c.regioes || []), ...(c.aromas || []), ...(isEn() ? [T(c.origem), T(c.tipo_vinho), ...(c.regioes || []).map(T), ...(c.aromas || []).map(T)] : [])]
                            .join(" ").toLowerCase().includes(query)) &&
                        (!color || c.cor === color) && (!origin || c.origem === origin);
                });
                document.getElementById("result-count").textContent = isEn()
                    ? `${filtered.length} ${filtered.length === 1 ? "variety found" : "varieties found"} · showing ${Math.min(filtered.length, atlasLimit)}`
                    : `${filtered.length} ${filtered.length === 1 ? "casta encontrada" : "castas encontradas"} · a mostrar ${Math.min(filtered.length, atlasLimit)}`;
                document.getElementById("atlas-grid").innerHTML = filtered.length
                    ? filtered.slice(0, atlasLimit).map(grapeCard).join("")
                    : '<div class="empty-state">Nenhuma casta corresponde aos filtros selecionados.</div>';
                const more = document.getElementById("atlas-more");
                more.style.display = filtered.length > atlasLimit ? "inline-block" : "none";
            }

            // Fotografia de cada prática (data/fotos-capitulos.json, página «vinha»).
            const PRACTICE_FOTO = {
                "adubo-verde": "adubo-verde",
                "composto-superficie": "composto",
                "rega-gota-a-gota": "rega",
                "sebe-viva": "sebe",
                "poda-seletiva": "poda",
                "solo-sempre-com-raiz": "solo-raiz",
            };
            function renderPractices() {
                const selected = practiceIds.map((id) => dicasDB.find((item) => item.id === id)).filter(
                    Boolean,
                );
                document.getElementById("practice-grid").innerHTML = selected.map((item) =>
                    `<article class="practice-card" data-tom="${escapeHtml(PRACTICE_FOTO[item.id] || "")}"><div class="practice-foto" data-foto-slot="${
                        escapeHtml("p-" + (PRACTICE_FOTO[item.id] || item.id))
                    }"></div><h3>${
                        escapeHtml(item.titulo)
                    }</h3><span class="practice-meta">${escapeHtml(item.categoria)} · ${
                        escapeHtml(item.quando)
                    }</span><p>${
                        escapeHtml(item.resumo)
                    }</p><details><summary>Ver aplicação</summary><ol>${
                        (item.passos || []).map((step) => `<li>${escapeHtml(step)}</li>`).join("")
                    }</ol></details></article>`
                ).join("");
            }

            function vinePests() {
                return pragasDB.filter((item) => {
                    const text = [item.nome_comum, item.descricao, ...(item.plantas_afetadas || [])]
                        .join(" ").toLowerCase();
                    return /videira|vinha|uva/.test(text);
                });
            }
            // Wikipedia-style: uma sensibilidade só vira link quando o próprio termo
            // corresponde a uma praga/doença já confirmada como afetando a videira — nunca
            // por adivinhação (ex.: "Ácaros" ou "Peronospora" ficam sem link por não haver
            // uma praga de videira cujo nome coincida com o termo usado aqui).
            function linkifySensibilidade(text, pests) {
                const norm = (s) =>
                    String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
                const t = norm(text);
                const pest = pests.find((p) => {
                    const root = norm(p.nome_comum.split("-")[0]);
                    return root.length > 3 && t.includes(root);
                });
                return pest
                    ? `<a href="/ecossistemas/especie-detalhe.html?id=${
                        encodeURIComponent(pest.id)
                    }">${escapeHtml(T(text))}</a>`
                    : escapeHtml(T(text));
            }
            function renderPests() {
                const all = vinePests(), visible = showAllPests ? all : all.slice(0, 6);
                document.getElementById("pest-grid").innerHTML = visible.map((item) =>
                    `<a class="catalog-card" href="/ecossistemas/especie-detalhe.html?id=${
                        encodeURIComponent(item.id)
                    }"><img src="${
                        escapeHtml(item.imagem || "/images/pragas-placeholder.svg")
                    }" alt="${
                        escapeHtml(item.nome_comum)
                    }" loading="lazy" onerror="this.onerror=null;this.src='/images/pragas-placeholder.svg'"><div class="catalog-card-body"><small>${
                        escapeHtml(item.tipo || "Praga ou doença")
                    }</small><h3>${
                        escapeHtml(item.nome_comum)
                    }</h3><p>${
                        escapeHtml(item.nome_cientifico || "Consultar ficha completa")
                    }</p></div></a>`
                ).join("");
                const button = document.getElementById("toggle-pests");
                button.style.display = all.length > 6 ? "inline-block" : "none";
                button.textContent = showAllPests
                    ? (isEn() ? "Collapse list" : "Recolher lista")
                    : (isEn() ? `Show all (${all.length})` : `Ver todos (${all.length})`);
            }

            // «Perfil em prova»: forma (radar) e níveis (barras 0-10) com a média das castas da mesma cor do atlas.
            function perfilCasta(c) {
                const p = c.perfil || {}, en = isEn(), branco = c.cor === "Branco";
                const tr = (pt, ing) => (en ? ing : pt);
                const num = (v) => new Intl.NumberFormat(en ? "en-GB" : "pt-PT", { maximumFractionDigits: 1 }).format(v);
                const grupo = castasDB.filter((x) => x.cor === c.cor);
                const media = (k) => grupo.reduce((t, x) => t + Number(x.perfil?.[k] || 0), 0) / (grupo.length || 1);
                // Nas brancas os taninos quase não contam: ficam na lista, mas fora do gráfico e da comparação.
                const semTaninos = branco && Number(p.taninos) <= 1;
                const eixos = [
                    { k: "acidez", nome: tr("Acidez", "Acidity") },
                    { k: "taninos", nome: tr("Taninos", "Tannins") },
                    { k: "alcool", nome: tr("Álcool", "Alcohol") },
                    { k: "corpo", nome: tr("Corpo", "Body") },
                ].map((e) => ({ ...e, v: Number(p[e.k]), m: media(e.k) }));
                const nivel = (k, v) => {
                    if (k === "taninos" && semTaninos) return tr("Sem expressão", "Negligible");
                    if (k === "alcool") return v <= 4 ? tr("Baixo", "Low") : v <= 7 ? tr("Médio", "Medium") : tr("Alto", "High");
                    const passo = v <= 2 ? 0 : v <= 4 ? 1 : v <= 6 ? 2 : v <= 8 ? 3 : 4;
                    if (k === "corpo") return [tr("Leve", "Light"), tr("Médio-leve", "Medium(-)"), tr("Médio", "Medium"), tr("Médio-encorpado", "Medium(+)"), tr("Encorpado", "Full")][passo];
                    if (k === "taninos") return [tr("Baixos", "Low"), tr("Médios-baixos", "Medium(-)"), tr("Médios", "Medium"), tr("Médios-altos", "Medium(+)"), tr("Altos", "High")][passo];
                    return [tr("Baixa", "Low"), tr("Média-baixa", "Medium(-)"), tr("Média", "Medium"), tr("Média-alta", "Medium(+)"), tr("Alta", "High")][passo];
                };
                // Radar
                const radar = eixos.filter((e) => !(semTaninos && e.k === "taninos"));
                const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / radar.length;
                const ponto = (i, v, r = 82) => [120 + Math.cos(ang(i)) * r * (v / 10), 120 + Math.sin(ang(i)) * r * (v / 10)];
                const forma = (valor) => radar.map((e, i) => ponto(i, valor(e)).map((n) => n.toFixed(1)).join(",")).join(" ");
                const rotulos = radar.map((e, i) => {
                    const [x, y] = ponto(i, 10, 98), cos = Math.cos(ang(i));
                    return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle"}">${e.nome}</text>`;
                }).join("");
                const grafico = `<svg class="perfil-radar" viewBox="-42 6 324 ${radar.length === 3 ? 200 : 232}" role="img" aria-label="${tr("Forma do perfil da casta face à média", "Shape of the grape profile against the average")}">
                    ${[2.5, 5, 7.5, 10].map((n) => `<polygon class="pr-anel" points="${forma(() => n)}"/>`).join("")}
                    ${radar.map((e, i) => `<line class="pr-eixo" x1="120" y1="120" x2="${ponto(i, 10)[0].toFixed(1)}" y2="${ponto(i, 10)[1].toFixed(1)}"/>`).join("")}
                    <polygon class="pr-media" points="${forma((e) => e.m)}"/>
                    <polygon class="pr-casta" points="${forma((e) => e.v)}"/>
                    ${radar.map((e, i) => `<circle class="pr-ponto" cx="${ponto(i, e.v)[0].toFixed(1)}" cy="${ponto(i, e.v)[1].toFixed(1)}" r="4"><title>${e.nome}: ${num(e.v)}/10</title></circle>`).join("")}
                    ${rotulos}
                </svg>`;
                const grupoNome = branco ? tr("brancas", "white") : tr("tintas", "red");
                const linhas = eixos.map((e) => {
                    const fora = semTaninos && e.k === "taninos";
                    const titulo = fora ? "" : tr(`${e.nome}: ${num(e.v)} em 10. Média das castas ${grupoNome}: ${num(e.m)}.`, `${e.nome}: ${num(e.v)} out of 10. Average of ${grupoNome} grapes: ${num(e.m)}.`);
                    return `<div class="pe-linha" title="${titulo}">
                        <span class="pe-nome">${e.nome}</span><span class="pe-nivel">${nivel(e.k, e.v)}</span><strong class="pe-valor">${num(e.v)}</strong>
                        <span class="pe-barra" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i${i < e.v ? ' class="on"' : ""}></i>`).join("")}${fora ? "" : `<b style="left:${(e.m * 10).toFixed(1)}%"></b>`}</span>
                    </div>`;
                }).join("");
                const comparar = eixos.filter((e) => !(semTaninos && e.k === "taninos"));
                const lista = (itens) => new Intl.ListFormat(en ? "en-GB" : "pt-PT", { type: "conjunction" }).format(itens.map((e) => e.nome.toLowerCase()));
                const acima = comparar.filter((e) => e.v - e.m >= 1), abaixo = comparar.filter((e) => e.m - e.v >= 1), perto = comparar.filter((e) => Math.abs(e.v - e.m) < 1);
                const leitura = [
                    acima.length ? `<strong>${tr("acima", "above")}</strong> ${tr("em", "for")} ${lista(acima)}` : "",
                    abaixo.length ? `<strong>${tr("abaixo", "below")}</strong> ${tr("em", "for")} ${lista(abaixo)}` : "",
                    perto.length ? `<strong>${tr("na média", "close to average")}</strong> ${tr("em", "for")} ${lista(perto)}` : "",
                ].filter(Boolean).join("; ");
                // Balança: leitura simplificada das duas forças que se compensam na boca (brancas: só a acidez conta do lado da frescura).
                const frescura = semTaninos ? Number(p.acidez) : (Number(p.acidez) + Number(p.taninos)) / 2;
                const volume = (Number(p.alcool) + Number(p.corpo)) / 2;
                const pende = volume - frescura, grau = Math.abs(pende);
                const ladoFresco = semTaninos || branco ? tr("a frescura", "freshness") : tr("a frescura e a firmeza", "freshness and grip");
                const veredicto = grau < 1 ? tr("Forças equilibradas", "Balanced forces")
                    : `${grau < 2.5 ? tr("Pende ligeiramente para", "Leans slightly towards") : tr("Pende claramente para", "Leans clearly towards")} ${pende < 0 ? ladoFresco : tr("o volume e o calor", "weight and warmth")}`;
                const posicao = 50 + Math.max(-5, Math.min(5, pende)) * 9;
                const balanca = `<div class="pc-balanca">
                    <p class="pb-titulo"><span>${tr("Equilíbrio", "Balance")}</span><strong>${veredicto}</strong></p>
                    <div class="pb-regua" role="img" aria-label="${veredicto}" title="${tr("Frescura", "Freshness")}: ${num(frescura)} · ${tr("Volume", "Weight")}: ${num(volume)}"><i style="left:${posicao.toFixed(1)}%"></i></div>
                    <p class="pb-polos"><span>${tr("Frescura", "Freshness")} <small>${semTaninos ? tr("acidez", "acidity") : tr("acidez e taninos", "acidity and tannins")}</small></span><span>${tr("Volume", "Weight")} <small>${tr("álcool e corpo", "alcohol and body")}</small></span></p>
                </div>`;
                return `<section class="perfil-casta" aria-labelledby="perfil-titulo" data-no-translate>
                    <header><h2 id="perfil-titulo">${tr("Perfil em prova", "Tasting profile")}</h2>
                        <p class="pc-legenda"><span class="pc-l-casta">${tr("Esta casta", "This grape")}</span><span class="pc-l-media">${tr(`Média das ${grupoNome}`, `Average of ${grupoNome} grapes`)}</span></p></header>
                    <div class="pc-corpo">${grafico}<div class="pc-escalas">${linhas}</div></div>
                    ${balanca}
                    <p class="pc-leitura">${tr(`Face à média das castas ${grupoNome} do atlas: `, `Compared with the average ${grupoNome} grape in the atlas: `)}${leitura}.</p>
                    <p class="pc-nota">${p.ph ? `${tr("pH típico", "Typical pH")} <strong>${num(p.ph)}</strong> · ${tr("quanto mais baixo, mais ácido.", "the lower, the more acidic.")} ` : ""}${tr("Valores indicativos da casta: cada vinho depende da vinha, da colheita e da vinificação. O equilíbrio é uma leitura simplificada, não uma nota de qualidade. Patamares inspirados na", "Indicative values for the grape: each wine depends on vineyard, harvest and winemaking. Balance is a simplified reading, not a quality score. Levels inspired by the")} <a href="https://www.wsetglobal.com/media/11766/wset_l3wines_sat_en_may2022_issue2.pdf" target="_blank" rel="noopener noreferrer">${tr("ficha de prova WSET", "WSET tasting card")}</a>.</p>
                </section>`;
            }

            function showDetail(id) {
                const c = castasDB.find((item) => item.id === id);
                if (!c) return;
                const related = castasDB.filter((item) =>
                    item.id !== c.id && item.cor === c.cor &&
                    (item.regioes || []).some((r) => (c.regioes || []).includes(r))
                ).slice(0, 4);
                const profile = c.perfil || {}, tech = c.tecnico || {}, pests = vinePests();
                document.getElementById("casta-detail-view").innerHTML =
                    `<div class="detail-hero" data-cor="${c.cor === "Branco" ? "branco" : "tinto"}"><div><span class="category-label">${
                        escapeHtml(T(c.cor))
                    } · ${escapeHtml(T(c.tipo_vinho))}</span><h1 data-no-translate>${
                        escapeHtml(c.nome)
                    }</h1><p class="detail-intro">${
                        escapeHtml(T(c.historia) || "-")
                    }</p>${perfilCasta(c)}</div><aside class="detail-panel"><h3>Identidade</h3><p><strong>Origem:</strong> ${
                        escapeHtml(T(c.origem) || "-")
                    }</p><p><strong>Regiões:</strong> ${
                        escapeHtml((c.regioes || []).map(T).join(", ") || "-")
                    }</p><p><strong>Sinónimos:</strong> ${
                        escapeHtml((c.sinonimos || []).join(", ") || "-")
                    }</p><p><strong>Aromas:</strong> ${
                        escapeHtml((c.aromas || []).map(T).join(" · ") || "-")
                    }</p><p><strong>Potencial de guarda:</strong> ${
                        escapeHtml(T(c.potencial_guarda) || "-")
                    }</p></aside></div><span class="detail-back" id="detail-back">← voltar ao atlas</span><div class="detail-columns"><article class="detail-box"><h3>Condições da vinha</h3><p><strong>Solo:</strong> ${
                        escapeHtml(T(tech.solo) || "-")
                    }</p><p><strong>Clima:</strong> ${
                        escapeHtml(T(tech.clima) || "-")
                    }</p><p><strong>Exposição:</strong> ${
                        escapeHtml(T(tech.exposicao) || "-")
                    }</p><p><strong>Irrigação:</strong> ${
                        escapeHtml(T(tech.irrigacao) || "-")
                    }</p><p><strong>Compasso:</strong> ${
                        escapeHtml(tech.distancia || "-")
                    }</p></article><article class="detail-box"><h3>Gestão e observação</h3><p><strong>Maturação:</strong> ${
                        escapeHtml(T(c.maturacao) || "-")
                    }</p><p><strong>Vigor:</strong> ${
                        escapeHtml(T(c.vigor) || "-")
                    }</p><p><strong>Produtividade:</strong> ${
                        escapeHtml(TP(c.produtividade) || "-")
                    }</p><p><strong>Sensibilidades:</strong> ${
                        (c.sensibilidades || []).length
                            ? c.sensibilidades.map((s) => linkifySensibilidade(s, pests)).join(", ")
                            : "-"
                    }</p><p>${
                        escapeHtml(T(tech.observacao) || "Confirmar sempre as decisões na parcela.")
                    }</p></article><article class="detail-box"><h3>Castas próximas</h3><div class="card-tags">${
                        related.map((item) =>
                            `<button class="btn-clean related-casta" data-no-translate data-id="${escapeHtml(item.id)}">${
                                escapeHtml(item.nome)
                            }</button>`
                        ).join("") || "-"
                    }</div></article><article class="detail-box"><h3>Biodiversidade útil</h3><p>Manter cobertura adaptada, flora espontânea identificada, sebes nativas e refúgios. Monitorizar antes de intervir e preservar auxiliares já presentes.</p></article></div>`;
                document.getElementById("enologia-list-view").style.display = "none";
                document.getElementById("casta-detail-view").style.display = "block";
                window.scrollTo({ top: 0, behavior: "smooth" });
                document.getElementById("detail-back").onclick = hideDetail;
                document.querySelectorAll(".related-casta").forEach((button) =>
                    button.onclick = () => showDetail(button.dataset.id)
                );
            }
            function hideDetail() {
                document.getElementById("enologia-list-view").style.display = "block";
                document.getElementById("casta-detail-view").style.display = "none";
                window.scrollTo({ top: 0, behavior: "smooth" });
            }

            function renderNews() {
                const container = document.getElementById("noticias-enologia-dinamico");
                container.innerHTML =
                    noticiasEno.slice(0, visibleNews).map((n) => window.BioCultureNews.cardHtml(n)).join("") ||
                    '<div class="empty-state">Sem notícias de enologia disponíveis neste momento.</div>';
                document.getElementById("btn-load-more-eno").style.display =
                    noticiasEno.length > visibleNews ? "inline-block" : "none";
            }

            async function init() {
                try {
                    const responses = await Promise.all(
                        [
                            "/data/bioregioes.json",
                            "/data/castas.json",
                            "/data/pragas.json",
                            "/data/dicas.json",
                            "/data/noticias.json",
                        ].map((url) =>
                            url === "/data/bioregioes.json"
                                ? window.BioCultureRegion.load({ fallback: false })
                                : fetch(url, { cache: "no-cache" }).then((r) => {
                                    if (!r.ok) throw new Error(url);
                                    return r.json();
                                })
                        ),
                    );
                    [locationsDB, castasDB, pragasDB, dicasDB] = responses;
                    if (isEn()) castasEn = await fetch("/data/castas-en.json?v=3").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
                    noticiasEno = (window.BioCultureNews?.rank(responses[4]) || responses[4]).filter((n) => {
                        const original = n.pt || n;
                        return `${n.categoria || ""} ${original.categoria || ""} ${original.titulo || ""}`
                            .toLowerCase().match(/enologia|vinho|vinha|viticultura/);
                    });
                    const origins = [...new Set(castasDB.map((c) => c.origem).filter(Boolean))].sort((
                        a,
                        b,
                    ) => a.localeCompare(b, "pt"));
                    document.getElementById("origin-filter").insertAdjacentHTML(
                        "beforeend",
                        origins.map((origin) =>
                            `<option value="${escapeHtml(origin)}">${escapeHtml(T(origin))}</option>`
                        ).join(""),
                    );
                    const saved = localStorage.getItem("biocultura_region");
                    const info = locationsDB.find((item) => String(item.id) === String(saved)) || null;
                    renderStats();
                    renderRegion(info);
                    renderAtlas();
                    renderPractices();
                    renderPests();
                    renderNews();
                    document.getElementById("show-region-all").onclick = () => {
                        showAllRegional = !showAllRegional;
                        renderRegion(info);
                    };
                    document.getElementById("toggle-pests").onclick = () => {
                        showAllPests = !showAllPests;
                        renderPests();
                    };
                    document.getElementById("btn-load-more-eno").onclick = () => {
                        visibleNews += 4;
                        renderNews();
                    };
                    ["casta-search", "color-filter", "origin-filter"].forEach((id) =>
                        document.getElementById(id).addEventListener(
                            id === "casta-search" ? "input" : "change",
                            () => renderAtlas(true),
                        )
                    );
                    document.getElementById("atlas-more").onclick = () => {
                        atlasLimit += 12;
                        renderAtlas();
                    };
                    document.querySelectorAll(".quick-filter").forEach((button) => {
                        button.onclick = () => {
                            atlasQuickFilter = button.dataset.quick;
                            document.querySelectorAll(".quick-filter").forEach((item) => item.classList.toggle("active", item === button));
                            renderAtlas(true);
                        };
                    });
                    document.addEventListener("click", (event) => {
                        const card = event.target.closest("[data-casta]");
                        if (card) showDetail(card.dataset.casta);
                    });
                    document.addEventListener("keydown", (event) => {
                        const card = event.target.closest("[data-casta]");
                        if (card && (event.key === "Enter" || event.key === " ")) {
                            event.preventDefault();
                            showDetail(card.dataset.casta);
                        }
                    });
                } catch (error) {
                    console.error("Erro ao carregar a Vinha Viva:", error);
                    document.getElementById("atlas-grid").innerHTML =
                        '<div class="empty-state">Não foi possível carregar os dados da vinha.</div>';
                }
            }
            fetch("/sidebar-content.html").then((r) => r.text()).then((html) => {
                document.getElementById("sidebar").innerHTML = html;
                init();
            }).catch(() => init());
