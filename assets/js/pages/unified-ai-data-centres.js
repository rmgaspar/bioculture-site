(function () {
    "use strict";
    /* Estilo comum dos gráficos de linha: letra do site, grelha discreta, anos na horizontal e sem pontos (aparecem ao passar o cursor). */
    if (window.Chart) {
        Chart.defaults.font.family = '"Source Sans Pro", sans-serif';
        Chart.defaults.font.size = 12;
        Chart.defaults.color = "#56635b";
        Chart.defaults.scale.grid.color = "#eef1ee";
        Chart.defaults.scale.border.display = false;
        Chart.defaults.scale.ticks.maxRotation = 0;
        Chart.defaults.scale.ticks.autoSkipPadding = 16;
        Chart.defaults.elements.point.radius = 0;
        Chart.defaults.elements.point.hoverRadius = 4;
    }
    var en = !!window.BioCultureI18n?.isEnglish,
        $ = function (x) {
            return document.getElementById(x);
        },
        tr = function (a, b) {
            return en ? b : a;
        },
        fmt = function (v, d) {
            return new Intl.NumberFormat(en ? "en-GB" : "pt-PT", {
                maximumFractionDigits: d == null ? 1 : d,
            }).format(v);
        },
        load = function (n) {
            return fetch("/data/" + n).then(function (r) {
                if (!r.ok) throw Error(n);
                return r.json();
            });
        };
    var tx = {
        "Observatório global · IA e centros de dados": "Global observatory · AI and data centres",
        "A nuvem cresce.": "The cloud grows.",
        "O território paga.": "Territory pays.",
        "A inteligência artificial depende de edifícios, chips, eletricidade, água, redes e sistemas de refrigeração. Tornar essa infraestrutura visível é o primeiro passo para medir os impactos que ficam fora do ecrã.":
            "Artificial intelligence depends on buildings, chips, electricity, water, grids and cooling systems. Making this infrastructure visible is the first step towards measuring impacts beyond the screen.",
        "Escala global": "Global scale",
        "Uma nova carga concentrada": "A new concentrated load",
        "A procura elétrica dos centros de dados cresce muito mais depressa do que a restante procura mundial. A projeção não é destino: depende de eficiência, adoção, redes e decisões públicas.":
            "Data-centre electricity demand is growing much faster than the rest of global demand. The projection is not destiny: it depends on efficiency, adoption, grids and public decisions.",
        "A carregar dados…": "Loading data…",
        "Como ler:": "How to read:",
        "2025 é uma estimativa; 2030 é o cenário-base da IEA, não uma medição.":
            "2025 is an estimate; 2030 is the IEA base case, not a measurement.",
        Eletricidade: "Electricity",
        "Do consumo atual à projeção": "From current consumption to projection",
        "Valores mundiais para todos os centros de dados; não representam apenas IA.":
            "Global values for all data centres; they do not represent AI alone.",
        "Consumo mundial de centros de dados": "Global data-centre consumption",
        "O que os números deixam de fora": "What the figures leave out",
        "Sistemas vivos": "Living systems",
        "Seis pressões que precisam de medição": "Six pressures that require measurement",
        "Impactos dependem do lugar, tecnologia, clima, rede, fase de obra e transparência do operador.":
            "Impacts depend on place, technology, climate, grid, construction phase and operator transparency.",
        "Casos e lacunas": "Cases and gaps",
        "O que as instalações publicam": "What facilities disclose",
        "Licenciar e monitorizar": "License and monitor",
        "O que deve ser público por instalação": "What should be public for every facility",
        Relatórios: "Reports",
        "Fontes e acompanhamento": "Sources and monitoring",
        Atualidade: "Latest",
        "IA e centros de dados em foco": "AI and data centres in focus",
        Transparência: "Transparency",
        "Como ler estes dados": "How to read this data",
    };
    if (en) {
        var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT),
            ns = [];
        while (w.nextNode()) ns.push(w.currentNode);
        ns.forEach(function (n) {
            var k = (n.nodeValue || "").trim();
            if (tx[k]) n.nodeValue = n.nodeValue.replace(k, tx[k]);
        });
        void 0;
    }
    Promise.all([
        load("ai-data-centres-overview.json"),
        load("ai-data-centres-pressures.json"),
        load("impacto_digital.json"),
    ])
        .then(function (a) {
            var o = a[0],
                p = a[1],
                cases = a[2],
                g = o.global_metrics;
            $("ai-metrics").innerHTML = [
                [
                    tr("Consumo estimado · ", "Estimated consumption · ") + g.latest_year,
                    fmt(g.electricity_latest_twh, 0) + " TWh",
                    fmt(g.latest_global_share_pct, 1) + "% " + tr("da eletricidade mundial", "of global electricity"),
                ],
                [
                    tr("Cenário-base · 2030", "Base case · 2030"),
                    fmt(g.electricity_2030_twh_base_case, 0) + " TWh",
                    tr("projeção IEA", "IEA projection"),
                ],
                [
                    tr("Crescimento em ", "Growth in ") + g.latest_year,
                    "+" + fmt(g.growth_latest_year_pct, 0) + "%",
                    tr("centros focados em IA: +", "AI-focused centres: +") + fmt(g.ai_focused_growth_latest_year_pct, 0) + "%",
                ],
                [
                    tr("Água consumida · ", "Water consumed · ") + g.water_reference_year,
                    fmt(g.water_consumption_bn_litres / 1000, 2) + " km³",
                    fmt(g.water_consumption_bn_litres, 0) + tr(" mil milhões de litros (IEA); 2030: ", " billion litres (IEA); 2030: ") + fmt(g.water_2030_bn_litres / 1000, 1) + " km³",
                ],
                [
                    tr("Casos nacionais com detalhe", "National detailed cases"),
                    cases.length,
                    tr("inventário português", "Portuguese inventory"),
                ],
            ]
                .map(function (x) {
                    return (
                        '<article class="metric-card"><small>' +
                        x[0] +
                        "</small><strong>" +
                        x[1] +
                        "</strong><span>" +
                        x[2] +
                        "</span></article>"
                    );
                })
                .join("");
            $("ai-metrics").setAttribute("aria-busy", "false");
            $("ai-insight").hidden = false;
            $("ai-insight").innerHTML =
                "<strong>" +
                tr("A escala material:", "The material scale:") +
                "</strong> " +
                tr(
                    "mais eletricidade implica também mais capacidade de rede, refrigeração e equipamento; a água, o solo e os ecossistemas continuam muito menos transparentes.",
                    "more electricity also means more grid capacity, cooling and equipment; water, land and ecosystems remain far less transparent.",
                );
            var pts = function (keep) {
                return o.electricity_series.filter(keep).map(function (x) {
                    return { x: x.year, y: x.twh };
                });
            };
            new Chart($("electricity-chart"), {
                type: "line",
                data: {
                    datasets: [
                        {
                            label: tr("Estimativa", "Estimate"),
                            data: pts(function (x) { return x.kind !== "projection"; }),
                            borderColor: "#536f82",
                            backgroundColor: "#536f8218",
                            fill: true,
                        },
                        {
                            label: tr("Projeção IEA", "IEA projection"),
                            data: pts(function (x) { return x.year >= g.latest_year; }),
                            borderColor: "#a66e54",
                            borderDash: [7, 5],
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { labels: { boxWidth: 10 } },
                        tooltip: { callbacks: { title: function (i) { return String(i[0].parsed.x); }, label: function (i) { return i.dataset.label + ": " + fmt(i.parsed.y, 0) + " TWh"; } } },
                    },
                    scales: {
                        x: { type: "linear", min: 2023, max: 2030, grid: { display: false }, ticks: { stepSize: 1, callback: function (v) { return String(v); } } },
                        y: { beginAtZero: true, title: { display: true, text: "TWh" } },
                    },
                },
            });
            $("pressure-system").innerHTML = p.systems
                .map(function (x) {
                    return (
                        "<article><b>" +
                        (en ? x.title_en : x.title_pt) +
                        "</b><p>" +
                        (en ? x.body_en : x.body_pt) +
                        "</p></article>"
                    );
                })
                .join("");
            var valid = function (v) {
                    return v !== undefined && v !== null && v !== "" && v !== "-";
                },
                fields = [
                    ["capacidade_ti_mw", tr("Potência TI publicada", "Published IT capacity")],
                    ["consumo_agua", tr("Água publicada", "Published water data")],
                    ["wue", "WUE"],
                    ["pue", "PUE"],
                ],
                counts = fields.map(function (f) {
                    return cases.filter(function (x) {
                        return valid(x[f[0]]);
                    }).length;
                });
            $("disclosure-metrics").innerHTML = fields
                .map(function (f, i) {
                    return (
                        '<article class="metric-card"><small>' +
                        f[1] +
                        "</small><strong>" +
                        counts[i] +
                        "/" +
                        cases.length +
                        "</strong><span>" +
                        tr("registos com valor", "records with a value") +
                        "</span></article>"
                    );
                })
                .join("");
            $("case-grid").innerHTML = cases
                .map(function (x) {
                    return (
                        '<article class="case-card"><small>' +
                        x.status +
                        "</small><h3>" +
                        x.nome +
                        "</h3><p><strong>" +
                        x.operador +
                        "</strong> · " +
                        (valid(x.capacidade_ti_mw)
                            ? x.capacidade_ti_mw + " MW"
                            : tr("potência não publicada", "capacity not disclosed")) +
                        "</p><p>" +
                        tr("Água: ", "Water: ") +
                        (valid(x.consumo_agua)
                            ? x.consumo_agua
                            : tr("não publicada", "not disclosed")) +
                        "</p><details><summary>" +
                        tr(
                            "Biodiversidade, calor e incertezas",
                            "Biodiversity, heat and uncertainty",
                        ) +
                        "</summary><p>" +
                        [x.biodiversidade, x.aquecimento_solo, x.incertezas]
                            .filter(valid)
                            .join(" ") +
                        "</p></details></article>"
                    );
                })
                .join("");
            $("report-grid").innerHTML = [
                [
                    "IEA · 2026",
                    tr("Questões-chave sobre energia e IA", "Key questions on energy and AI"),
                    tr(
                        "Números de 2025 e cenários até 2030 para eletricidade, capacidade instalada e redes.",
                        "2025 figures and scenarios to 2030 for electricity, installed capacity and grids.",
                    ),
                    "https://www.iea.org/reports/key-questions-on-energy-and-ai",
                ],
                [
                    "UNU-INWEH · 2026",
                    tr("Carbono, água e solo da IA", "AI’s carbon, water and land footprints"),
                    tr(
                        "Projeta para 2030 uma pegada hídrica de 9,3 biliões de litros associada à eletricidade. É uma medida diferente do consumo estimado pela IEA: não se comparam nem se somam.",
                        "Projects a 2030 water footprint of 9.3 trillion litres linked to electricity. It is a different measure from the IEA’s estimated consumption: they cannot be compared or added.",
                    ),
                    "https://unu.edu/inweh/news/environmental-cost-of-AIs-Enrgy-use-carbon-water-and-land-footprints",
                ],
                [
                    "IEA · 2025",
                    tr("Energia e IA", "Energy and AI"),
                    tr(
                        "Cenários globais para procura elétrica, servidores acelerados, redes e emissões.",
                        "Global scenarios for electricity demand, accelerated servers, grids and emissions.",
                    ),
                    "https://www.iea.org/reports/energy-and-ai",
                ],
                [
                    "UE",
                    tr("Relato por centro de dados", "Data-centre reporting"),
                    tr(
                        "O regime europeu procura tornar comparáveis energia, água, calor residual e eficiência. Em setembro de 2026, a Comissão adotou um rótulo de A a G para centros a partir de 500 kW.",
                        "The European framework seeks comparable energy, water, waste heat and efficiency reporting. In September 2026 the Commission adopted an A-to-G label for centres of 500 kW and above.",
                    ),
                    "https://energy.ec.europa.eu/topics/energy-efficiency/energy-efficiency-targets-directive-and-rules/energy-efficiency-directive/energy-performance-data-centres_en",
                ],
                [
                    "LBNL",
                    tr("Procura nos Estados Unidos", "Demand in the United States"),
                    tr(
                        "A análise nacional mostra a velocidade da expansão e a importância das diferenças regionais.",
                        "National analysis shows the speed of expansion and the importance of regional differences.",
                    ),
                    "https://eta.lbl.gov/publications/2024-united-states-data-center",
                ],
            ]
                .map(function (x) {
                    return (
                        '<article class="report-card"><div class="report-brand"><span class="tag">' +
                        x[0] +
                        "</span></div><strong>" +
                        x[1] +
                        "</strong><p>" +
                        x[2] +
                        '</p><a href="' +
                        x[3] +
                        '" target="_blank" rel="noopener noreferrer">' +
                        tr("Consultar fonte ↗", "Read source ↗") +
                        "</a></article>"
                    );
                })
                .join("");
            $("source-links").innerHTML = p.sources
                .map(function (x) {
                    return (
                        '<a href="' +
                        x.url +
                        '" target="_blank" rel="noopener noreferrer">' +
                        x.organisation +
                        " ↗</a>"
                    );
                })
                .join("");
        })
        .catch(function (e) {
            console.error(e);
            $("ai-metrics").innerHTML =
                "<p>" + tr("Dados indisponíveis.", "Data unavailable.") + "</p>";
        });
    fetch("/data/noticias.json")
        .then(function (r) {
            return r.json();
        })
        .then(function (items) {
            var n = (window.BioCultureNews ? window.BioCultureNews.rank(items) : items)
                .filter(function (x) {
                    var c = window.BioCultureI18n?.content(x) || x.pt || x;
                    return window.BioCultureNews.about(x, ["centro de dados", "centros de dados", "data cent*", "datacenter*", "inteligência artificial", "artificial intelligence", "IA", "AI", "chips", "semicondutor*", "semiconductor*", "cloud", "nuvem"], ["impacto-digital"]);
                })
                .slice(0, 6);
            $("ai-news").innerHTML =
                n
                    .map(function (x) { return window.BioCultureNews.cardHtml(x); })
                    .join("") ||
                "<p>" + tr("Sem notícias desta categoria.", "No news in this category.") + "</p>";
        });
    Promise.resolve();
})();
