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
        fmt = function (v) {
            return new Intl.NumberFormat(en ? "en-GB" : "pt-PT", {
                maximumFractionDigits: 2,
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
            "Observatório global · Solo": "Global observatory · Soil",
            "O solo guarda": "Soil holds",
            "a memória da paisagem.": "the memory of the landscape.",
            "Sob cada paisagem, água, carbono, raízes e organismos formam um sistema vivo. Os dados mostram onde essa base está a perder funções — e onde pode ser restaurada.":
                "Beneath every landscape, water, carbon, roots and organisms form a living system. Data shows where this foundation is losing functions — and where it can be restored.",
            "Retrato global": "Global picture",
            "A degradação avança, a restauração torna-se urgente":
                "Degradation advances, restoration becomes urgent",
            Evolução: "Change",
            "Dois períodos, uma mudança global": "Two periods, one global change",
            "Países e territórios": "Countries and territories",
            "Mudar de escala": "Change scale",
            "Explorar país ou território": "Explore a country or territory",
            "Ver o solo em Portugal": "See soil in Portugal",
            "Sistema vivo": "Living system",
            "Da formação à regeneração": "From formation to regeneration",
            Relatórios: "Reports",
            "O que as instituições observam": "What institutions observe",
            Atualidade: "Latest",
            "Solo em foco": "Soil in focus",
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
            "soil-overview.json",
            "soil-countries.json",
            "soil-timeseries.json",
            "soil-sources.json",
        ].map(load),
    )
        .then(function (a) {
            var o = a[0],
                c = a[1],
                t = a[2],
                s = a[3],
                world = o.headline_metrics.sort(function (x, y) {
                    return x.year - y.year;
                });
            $("global-metrics").innerHTML = [
                [
                    tr("Terra degradada · 2015", "Degraded land · 2015"),
                    fmt(world[0].value) + "%",
                    "UNCCD",
                ],
                [
                    tr("Terra degradada · 2019", "Degraded land · 2019"),
                    fmt(world[1].value) + "%",
                    "UNCCD",
                ],
                [
                    tr("Terra mundial degradada", "World land degraded"),
                    tr("até 40%", "up to 40%"),
                    tr("Contexto UNCCD", "UNCCD context"),
                ],
                [
                    tr("Restauração necessária", "Restoration needed"),
                    tr("1,5 mil milhões ha", "1.5 billion ha"),
                    "2030",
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
                    "a degradação reduz produtividade, carbono, infiltração e biodiversidade. Desertificação é uma forma de degradação em zonas secas, não um sinónimo para todos os solos.",
                    "degradation reduces productivity, carbon, infiltration and biodiversity. Desertification is land degradation in drylands, not a synonym for every soil process.",
                );
            // Dois períodos oficiais: não há série contínua, por isso em vez de duas barras compara-se o ponto de partida com o de chegada.
            (function () {
                var host = $("soil-degradation-chart").parentElement,
                    a = world[0],
                    b = world[world.length - 1],
                    max = Math.ceil(Math.max(a.value, b.value) / 5) * 5 + 5,
                    pct = function (v) {
                        return (v / max) * 100;
                    },
                    f1 = function (v) {
                        return new Intl.NumberFormat(en ? "en-GB" : "pt-PT", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
                    },
                    d = Math.round(b.value * 10) / 10 - Math.round(a.value * 10) / 10,
                    ticks = "";
                for (var t = 0; t <= max; t += 5) ticks += '<span style="left:' + pct(t) + '%">' + t + "%</span>";
                host.classList.remove("chart-wrap");
                host.innerHTML =
                    '<div class="dumbbell" role="img" aria-label="' +
                    tr("Proporção de terra degradada: ", "Share of degraded land: ") + a.year + " " + f1(a.value) + "%, " + b.year + " " + f1(b.value) + '%">' +
                    '<div class="db-values"><div><strong>' + f1(a.value) + "%</strong><span>" + a.year + "</span></div>" +
                    '<div class="db-delta"><b>' + (d >= 0 ? "+" : "−") + f1(Math.abs(d)) + " " + tr("pontos percentuais", "percentage points") + "</b><i></i></div>" +
                    '<div class="db-to"><strong>' + f1(b.value) + "%</strong><span>" + b.year + "</span></div></div>" +
                    '<div class="db-track"><i class="db-span" style="left:' + pct(Math.min(a.value, b.value)) + "%;width:" + pct(Math.abs(d)) + '%"></i>' +
                    '<b class="db-dot db-dot-a" style="left:' + pct(a.value) + '%"></b><b class="db-dot db-dot-b" style="left:' + pct(b.value) + '%"></b></div>' +
                    '<div class="db-ticks">' + ticks + "</div></div>";
            })();
            $("soil-restoration-context").innerHTML =
                '<strong class="summary-value">1,5</strong><p>' +
                tr("mil milhões de hectares", "billion hectares") +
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
                        : [];
                $("country-panel").innerHTML = e
                    ? '<div class="country-summary">' +
                      rows
                          .map(function (x, i) {
                              var ref = world.find(function (w) {
                                  return w.year === x.year;
                              });
                              return (
                                  '<article class="country-value"><small>' +
                                  tr("Terra degradada", "Degraded land") +
                                  " · " +
                                  x.year +
                                  "</small><strong>" +
                                  fmt(x.value) +
                                  "%</strong><p>ODS 15.3.1</p>" +
                                  window.BioCulturaLevel.html("sdg_15_3_1_degraded_land", x.value, {
                                      world: ref ? ref.value : null,
                                      rank: i === rows.length - 1,
                                      entities: c.entities,
                                      codeOf: function (z) {
                                          return z.geography.m49;
                                      },
                                  }) +
                                  "</article>"
                              );
                          })
                          .join("") +
                      '<p class="country-note">' +
                      tr(
                          "Dois períodos oficiais; diferenças podem refletir mudança real, dados e metodologia nacional.",
                          "Two official periods; differences may reflect real change, data and national methodology.",
                      ) +
                      "</p></div>"
                    : '<div class="empty-state">' +
                      EI +
                      tr("Escolha uma geografia", "Choose a geography") +
                      "</div>";
            };
            $("report-grid").innerHTML = [
                [
                    "UNCCD",
                    tr("Medir a degradação", "Measuring degradation"),
                    tr(
                        "O indicador integra cobertura do solo, produtividade e carbono orgânico segundo a regra “um fora, todos fora”.",
                        "The indicator combines land cover, productivity and soil organic carbon using the one-out, all-out rule.",
                    ),
                    "https://unstats.un.org/sdgs/metadata/files/Metadata-15-03-01.pdf",
                ],
                [
                    "UNCCD",
                    tr("Restaurar à escala da paisagem", "Restore at landscape scale"),
                    tr(
                        "Até 40% da terra mundial está degradada, afetando clima, biodiversidade, água, alimentos e meios de vida.",
                        "Up to 40% of the world land is degraded, affecting climate, biodiversity, water, food and livelihoods.",
                    ),
                    "https://www.unccd.int/cop16/focus-areas/land-restoration",
                ],
                [
                    "FAO",
                    tr("Solo vivo, não apenas superfície", "Living soil, not just surface"),
                    tr(
                        "Erosão, perda de carbono, compactação, salinização e contaminação afetam funções diferentes e exigem diagnósticos próprios.",
                        "Erosion, carbon loss, compaction, salinisation and contamination affect different functions and require distinct diagnoses.",
                    ),
                    "https://www.fao.org/soils-portal/en/",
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
                    return window.BioCultureNews.about(x, ["solo*", "soil*", "erosão", "erosion", "desertific*", "degradação", "land degradation", "land restoration", "restauro do solo", "compost*", "húmus", "humus", "pastagem*", "pasture*", "rangeland*"], ["solo"]);
                })
                .slice(0, 6);
            $("soil-news").innerHTML =
                n
                    .map(function (x) { return window.BioCultureNews.cardHtml(x); })
                    .join("") ||
                "<p>" + tr("Sem notícias desta categoria.", "No news in this category.") + "</p>";
        });
    Promise.resolve();
})();
