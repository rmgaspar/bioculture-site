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
    var D = "/data/",
        EI =
            '<svg aria-hidden="true" class="empty-state-icon" focusable="false" viewBox="0 0 64 64"><circle cx="26" cy="27" r="17"></circle><path d="M9 27h34M26 10c5 5 7 10.6 7 17s-2 12-7 17-7-10.6-7-17 2-12 7-17z"></path><path d="M45 29c7.2 0 13 5.6 13 12.5C58 50 45 60 45 60s-13-10-13-18.5C32 34.6 37.8 29 45 29z"></path><circle cx="45" cy="40.5" r="4.2"></circle></svg>',
        en = !!window.BioCultureI18n?.isEnglish,
        $ = function (x) {
            return document.getElementById(x);
        },
        tr = function (a, b) {
            return en ? b : a;
        },
        fmt = function (v, d) {
            return new Intl.NumberFormat(en ? "en-GB" : "pt-PT", {
                maximumFractionDigits: d == null ? 3 : d,
            }).format(v);
        },
        load = function (n) {
            return fetch(D + n).then(function (r) {
                if (!r.ok) throw Error(n);
                return r.json();
            });
        };
    if (en) {
        var tx = {
            "Observatório global · Biodiversidade": "Global observatory · Biodiversity",
            "A vida existe": "Life exists",
            "em relação.": "in relationship.",
            "De genes a ecossistemas, cada espécie participa numa teia de relações. O Índice da Lista Vermelha mostra como o risco agregado de extinção está a mudar.":
                "From genes to ecosystems, every species participates in a web of relationships. The Red List Index shows how aggregate extinction risk is changing.",
            "Retrato global": "Global picture",
            "O risco de extinção continua a aumentar": "Extinction risk continues to rise",
            Evolução: "Trends",
            "Quarenta e cinco anos de risco agregado": "Forty-five years of aggregate risk",
            "Países e territórios": "Countries and territories",
            "Mudar de escala": "Change scale",
            "Explorar país ou território": "Explore a country or territory",
            "Ver biodiversidade em Portugal": "See biodiversity in Portugal",
            "Sistema vivo": "Living system",
            "Da diversidade à resiliência": "From diversity to resilience",
            Relatórios: "Reports",
            "O que as instituições observam": "What institutions observe",
            Atualidade: "Latest",
            "Biodiversidade em foco": "Biodiversity in focus",
            Transparência: "Transparency",
            "Como ler estes dados": "How to read this data",
        };
        var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT),
            ns = [];
        while (w.nextNode()) ns.push(w.currentNode);
        ns.forEach(function (n) {
            var k = (n.nodeValue || "").trim();
            if (tx[k]) n.nodeValue = n.nodeValue.replace(k, tx[k]);
        });
        void 0;
    }
    Promise.all(
        [
            "biodiversity-overview.json",
            "biodiversity-countries.json",
            "biodiversity-timeseries.json",
            "biodiversity-sources.json",
        ].map(load),
    )
        .then(function (a) {
            var o = a[0],
                c = a[1],
                t = a[2],
                s = a[3],
                heads = o.headline_metrics.sort(function (x, y) {
                    return x.year - y.year;
                }),
                first = heads[0],
                last = heads[1],
                change = ((last.value - first.value) / first.value) * 100;
            $("global-metrics").innerHTML = [
                [
                    tr("Índice global · ", "Global index · ") + first.year,
                    fmt(first.value, 4),
                    "IUCN · BirdLife",
                ],
                [
                    tr("Índice global · ", "Global index · ") + last.year,
                    fmt(last.value, 5),
                    "IUCN · BirdLife",
                ],
                [
                    tr("Variação relativa", "Relative change"),
                    fmt(change, 1) + "%",
                    first.year + "–" + last.year,
                ],
                [
                    tr("Espécies avaliadas", "Species assessed"),
                    tr("180 090", "180,090"),
                    tr("50 633 ameaçadas · IUCN, dez. 2026", "50,633 threatened · IUCN, Dec 2026"),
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
            $("global-metrics").setAttribute("aria-busy", "false");
            $("global-insight").hidden = false;
            $("global-insight").innerHTML =
                "<strong>" +
                tr("O retrato conjunto:", "The combined picture:") +
                "</strong> " +
                tr(
                    "o índice mundial desceu, mostrando que o risco agregado de extinção continua a agravar-se nos grupos abrangidos.",
                    "the global index declined, showing that aggregate extinction risk continues to worsen in the covered groups.",
                );
            var rows = t.observations
                .filter(function (x) {
                    return x.geography.m49 === "001";
                })
                .sort(function (x, y) {
                    return x.year - y.year;
                });
            window.BioCulturaSeries.label(
                $("biodiversity-rli-chart"),
                rows.map(function (x) {
                    return x.year;
                }),
            );
            new Chart($("biodiversity-rli-chart"), {
                type: "line",
                data: {
                    labels: rows.map(function (x) {
                        return x.year;
                    }),
                    datasets: [
                        {
                            data: rows.map(function (x) {
                                return x.value;
                            }),
                            borderColor: "#55765a",
                            backgroundColor: "#55765a18",
                            fill: true,
                            tension: 0.2,
                            pointRadius: 0,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: { grid: { display: false } },
                        y: { suggestedMin: 0.7, suggestedMax: 0.85 },
                    },
                },
            });
            $("biodiversity-assessments-context").innerHTML =
                '<strong class="summary-value">' + tr("180 090", "180,090") + '</strong><p>' +
                tr("espécies avaliadas; 50 633 ameaçadas (dezembro de 2026)", "species assessed; 50,633 threatened (December 2026)") +
                "</p>";
            var q = $("country-select");
            q.innerHTML = '<option value="">' + tr("Escolher…", "Choose…") + "</option>";
            window.BioCulturaGeo.fill(q, c.entities, function (e) {
                return e.geography.m49;
            });
            q.disabled = false;
            q.onchange = function () {
                var e = c.entities.find(function (x) {
                        return x.geography.m49 === q.value;
                    }),
                    rows = e
                        ? t.observations
                              .filter(function (x) {
                                  return x.geography.m49 === q.value;
                              })
                              .sort(function (x, y) {
                                  return x.year - y.year;
                              })
                        : [],
                    v = e && e.latest.sdg_15_5_1_red_list_index;
                if (!e) {
                    $("country-panel").innerHTML =
                        '<div class="empty-state">' +
                        EI +
                        tr("Escolha uma geografia", "Choose a geography") +
                        "</div>";
                    return;
                }
                $("country-panel").innerHTML =
                    '<div class="country-summary"><article class="country-value"><small>' +
                    tr("Índice mais recente", "Latest index") +
                    "</small><strong>" +
                    fmt(v.value, 5) +
                    "</strong><p>" +
                    v.year +
                    "</p>" +
                    window.BioCulturaLevel.html("sdg_15_5_1_red_list_index", v.value, {
                        world: last.value,
                        entities: c.entities,
                        codeOf: function (z) {
                            return z.geography.m49;
                        },
                    }) +
                    '</article><article class="country-value"><small>' +
                    tr("Intervalo de incerteza", "Uncertainty interval") +
                    "</small><strong>" +
                    fmt(v.lower_bound, 4) +
                    "–" +
                    fmt(v.upper_bound, 4) +
                    '</strong><p>IUCN · BirdLife</p></article><p class="country-note">' +
                    tr(
                        "O valor pondera a proporção da distribuição global das espécies presente nesta geografia.",
                        "The value weights the share of each species global range present in this geography.",
                    ) +
                    "</p></div>";
            };
            $("report-grid").innerHTML = [
                [
                    "IUCN",
                    tr("Uma tendência, não uma contagem", "A trend, not a count"),
                    tr(
                        "O Índice da Lista Vermelha considera apenas mudanças genuínas de categoria e evita confundir mais avaliações com mais perda.",
                        "The Red List Index uses genuine category changes and avoids confusing more assessments with more loss.",
                    ),
                    "https://www.iucnredlist.org/assessment/red-list-index",
                ],
                [
                    "IPBES",
                    tr("Cinco pressões diretas", "Five direct drivers"),
                    tr(
                        "Mudança de uso do território e do mar, exploração, clima, poluição e espécies invasoras interagem e afetam ecossistemas.",
                        "Land and sea-use change, exploitation, climate, pollution and invasive species interact and affect ecosystems.",
                    ),
                    "https://www.ipbes.net/global-assessment",
                ],
                [
                    "CBD",
                    tr("Fora do caminho para 2030", "Off track for 2030"),
                    tr(
                        "Na COP17 (Erevan, outubro de 2026), o primeiro balanço global concluiu que o mundo não vai cumprir as 23 metas de 2030 sem acelerar. Os países aprovaram um plano de prioridades, o Caminho de Erevan.",
                        "At COP17 (Yerevan, October 2026) the first global review found the world is off track for the 23 targets for 2030. Countries adopted a set of priorities, the Yerevan Pathway.",
                    ),
                    "https://www.cbd.int/article/cop-17-closes",
                ],
                [
                    "UICN",
                    tr("Recifes: a primeira avaliação global", "Reefs: the first global assessment"),
                    tr(
                        "Em 127 ecorregiões, 96% dos recifes de coral de águas pouco profundas ficam classificados como Criticamente em Perigo de colapso até 2075.",
                        "Across 127 ecoregions, 96% of shallow-water coral reefs are rated Critically Endangered, at risk of collapse by 2075.",
                    ),
                    "https://iucn.org/press-release/202610/virtually-all-coral-reef-ecosystems-face-high-risk-collapse-50-years-iucn-red",
                ],
                [
                    "CMS · ONU",
                    tr("Rotas migratórias em declínio", "Migration routes in decline"),
                    tr(
                        "Em 2026, 49% das populações de espécies migratórias abrangidas pela convenção estavam em declínio, mais cinco pontos do que em 2024.",
                        "In 2026, 49% of migratory species populations covered by the convention were declining, five points more than in 2024.",
                    ),
                    "https://www.cms.int/news/new-report-decline-populations-migratory-species-animals-covered-un-treaty-worsens",
                ],
                [
                    "RAMSAR",
                    tr("Zonas húmidas: 22% perdidas", "Wetlands: 22% lost"),
                    tr(
                        "Desde 1970 perderam-se cerca de 411 milhões de hectares, e um quarto do que resta está em mau estado ecológico.",
                        "Some 411 million hectares have been lost since 1970, and a quarter of what remains is in poor ecological condition.",
                    ),
                    "https://global-wetland-outlook.ramsar.org/",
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
            $("source-links").innerHTML = s.sources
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
            $("global-metrics").innerHTML =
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
                    return window.BioCultureNews.about(x, ["biodivers*", "espécies ameaçadas", "threatened species", "endangered species", "invasor*", "invasive", "habitat*", "wildlife", "vida selvagem", "extinção", "extinction", "conservação", "conservation", "ecossistema*", "ecosystem*", "floresta*", "forest*", "polinizador*", "pollinator*", "orangotango*", "orangutan*", "tartaruga*", "turtle*", "aves", "birds", "gannet*", "alcatraz*"], ["biodiversidade", "conservacao"]);
                })
                .slice(0, 6);
            $("biodiversity-news").innerHTML =
                n
                    .map(function (x) { return window.BioCultureNews.cardHtml(x); })
                    .join("") ||
                "<p>" + tr("Sem notícias desta categoria.", "No news in this category.") + "</p>";
        });
    Promise.resolve();
})();
