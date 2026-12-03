
            const catColors = {
                "Água": "#3498db",
                "Ar": "#95a5a6",
                "Solo": "#e67e22",
                "Impacto Digital & IA": "#7b1fa2",
                "Mineração": "#c62828",
                "Biodiversidade": "#2ecc71",
                "Energia Ética": "#f1c40f",
            };

           const semIndexar = () => { if (document.querySelector('meta[name="robots"]')) return; const m = document.createElement("meta"); m.name = "robots"; m.content = "noindex"; document.head.appendChild(m); };
           async function carregarNoticia() {
                const urlParams = new URLSearchParams(window.location.search);
                const noticiaId = urlParams.get("id");

                let lang = window.BioCultureLanguageStore?.read() || "pt";
                if (!lang || lang === "undefined" || lang === "null") lang = "pt";

                if (!noticiaId) {
                    semIndexar();
                    window.location.href = "../index.html";
                    return;
                }

                try {
                    const previewProposal = urlParams.get("preview") === "proposal";
                    const [ativas, arquivo, propostas] = await Promise.all([
                        fetch("/data/noticias.json").then((r) => r.json()),
                        fetch("/data/noticias_arquivo.json").then((r) =>
                            r.ok ? r.json() : []
                        ),
                        previewProposal
                            ? fetch("/data/noticias_propostas.json").then((r) => r.ok ? r.json() : [])
                            : Promise.resolve([]),
                    ]);
                    const noticias = [...ativas, ...arquivo, ...propostas];
                    const n = noticias.find((item) => item.id === noticiaId);

                    if (n) {
                        window.BioCulturaCanonica?.definir(noticiaId);
                        const content = window.BioCultureI18n?.content(n) || n[lang] || n["pt"] || n;

                        document.getElementById("loading").style.display = "none";
                        document.getElementById("noticia-render").style.display = "block"; // <-- Este é o "show"

                        document.getElementById("titulo").innerText = content.titulo || "Sem título";
                        document.getElementById("corpo").innerHTML = content.corpo || "Conteúdo não disponível.";
                        document.title = (content.titulo || "bioCulture") + " — bioCulture";

                        // «O que importa para o território»: excerto próprio (`importa`) ou, nas notícias à mão, o resumo.
                        // Se não houver texto próprio e o corpo só repetir o resumo, a caixa esconde-se para não duplicar.
                        const plain = (html) => String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
                        const bioTxt = content.importa || content.resumo_biocultura || "";
                        // Com texto editorial (lide) e sem `importa`, o resumo é o excerto bruto da fonte: não se repete.
                        const repeatsBody = !content.importa && (!!content.lide || plain(content.corpo).startsWith(plain(bioTxt).slice(0, 120)));
                        const bioBox = document.getElementById("biocultura-box");
                        if (bioTxt && !repeatsBody) {
                            bioBox.style.display = "block";
                            document.getElementById("biocultura-txt").innerHTML = bioTxt;
                        } else {
                            bioBox.style.display = "none";
                        }

                        const image = document.getElementById("imagem");
                        const figure = document.getElementById("hero-figure");
                        const caption = document.getElementById("image-caption-source");
                        const fallbackImage = "/images/noticias-sem-imagem.webp";
                        const editorialCredit = lang === "en"
                            ? "bioCulture editorial image"
                            : "Imagem editorial bioCulture";
                        const sourceCredit = lang === "en"
                            ? (n.imagem_credito_en || n.imagem_credito_pt || "Image supplied by the source")
                            : (n.imagem_credito_pt || n.imagem_credito_en || "Imagem disponibilizada pela fonte");
                        const markEditorialImage = () => {
                            document.getElementById("hero-image-frame")?.classList.add("bioculture-owned-visual");
                            caption.innerText = editorialCredit;
                        };
                        if (n.imagem) {
                            image.src = n.imagem;
                            image.alt = content.titulo || "Imagem da notícia";
                            const isBioCultureImage = /^\/(images|assets\/dicas)\//.test(n.imagem);
                            document.getElementById("hero-image-frame")?.classList.toggle(
                                "bioculture-owned-visual",
                                isBioCultureImage
                            );
                            caption.innerText = isBioCultureImage ? editorialCredit : sourceCredit;
                            // Foto de contexto (a fonte não tem imagem): legenda do que mostra + ligação à página da foto.
                            if (n.imagem_contexto && n.imagem_pagina && /^https:\/\/commons\.wikimedia\.org\//.test(n.imagem_pagina)) {
                                const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
                                const what = lang === "en" ? n.imagem_contexto.en : n.imagem_contexto.pt;
                                caption.innerHTML = `${esc(what)} <a href="${esc(n.imagem_pagina)}" target="_blank" rel="noopener" style="color:inherit">${esc(sourceCredit)}</a>`;
                            }
                            image.addEventListener("error", () => {
                                if (image.dataset.fallbackApplied === "true") {
                                    figure.hidden = true;
                                    return;
                                }
                                image.dataset.fallbackApplied = "true";
                                image.src = fallbackImage;
                                image.alt = lang === "en"
                                    ? `bioCulture editorial illustration for ${window.BioCultureI18n?.category(n.categoria) || "the article"}`
                                    : `Ilustração editorial bioCulture para ${n.categoria || "a notícia"}`;
                                markEditorialImage();
                            });
                        } else {
                            image.dataset.fallbackApplied = "true";
                            image.src = fallbackImage;
                            image.alt = lang === "en" ? "bioCulture editorial illustration" : "Ilustração editorial bioCulture";
                            markEditorialImage();
                        }

                        document.getElementById("data").innerText = window.BioCultureI18n?.date(n.data) || n.data || "";
                        // Selo do tipo de conteúdo (notícia, comunicado, artigo científico, opinião…).
                        const tipoEl = document.getElementById("tipo");
                        const tipoLabel = window.BioCultureNews?.typeLabel(n) || "";
                        tipoEl.textContent = tipoLabel;
                        tipoEl.hidden = !tipoLabel;

                        // ---- Edição: lide, pontos-chave, ficha da sessão e série ----
                        let serieLabel = "";
                        (function editorial() {
                            const eng = lang === "en";
                            const safeE = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
                            const lide = content.lide || "";
                            const lideEl = document.getElementById("lide");
                            if (lide) { lideEl.textContent = lide; lideEl.hidden = false; }
                            const pontos = Array.isArray(content.pontos) ? content.pontos : [];
                            if (pontos.length) {
                                document.getElementById("pontos-titulo").textContent = eng ? "In brief" : "Em resumo";
                                document.getElementById("pontos-lista").innerHTML = pontos.map((x) => `<li>${safeE(x)}</li>`).join("");
                                document.getElementById("pontos").hidden = false;
                            }
                            const fmtData = (iso) => { try { return new Date(iso + "T12:00:00").toLocaleDateString(eng ? "en-GB" : "pt-PT", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return iso; } };
                            const ev = n.evento;
                            if (ev) {
                                document.getElementById("evento-titulo").textContent = eng ? "The session" : "A sessão";
                                const rows = [
                                    [eng ? "Date" : "Data", fmtData(ev.data)],
                                    [eng ? "Time" : "Hora", ev.hora],
                                    [eng ? "Format" : "Formato", ev.formato && (ev.formato[eng ? "en" : "pt"] || ev.formato.pt)],
                                    [eng ? "Organiser" : "Organização", ev.organizador],
                                ].filter((r) => r[1]);
                                document.getElementById("evento-dados").innerHTML = rows.map((r) => `<div><dt>${safeE(r[0])}</dt><dd>${safeE(r[1])}</dd></div>`).join("");
                                const links = [];
                                if (ev.gravacao) links.push(`<a href="${safeE(ev.gravacao)}" target="_blank" rel="noopener noreferrer">${eng ? "Recording and slides" : "Gravação e apresentações"} ↗</a>`);
                                document.getElementById("evento-links").innerHTML = links.join("");
                                document.getElementById("evento-card").hidden = false;
                            }
                            const sr = n.serie;
                            if (sr && sr.id) {
                                const irmaos = noticias.filter((x) => x.serie && x.serie.id === sr.id).sort((a, b) => a.serie.parte - b.serie.parte);
                                const rom = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
                                serieLabel = (eng ? "Series · Part " : "Série · Parte ") + (rom[sr.parte] || sr.parte) + (eng ? " of " : " de ") + (rom[sr.total || irmaos.length] || sr.total || irmaos.length);
                                if (irmaos.length > 1) {
                                    document.getElementById("news-serie-titulo").textContent = eng ? "In this series" : "Nesta série";
                                    document.getElementById("news-serie-nome").textContent = (sr.nome && (sr.nome[eng ? "en" : "pt"] || sr.nome.pt)) || "";
                                    document.getElementById("news-serie-lista").innerHTML = irmaos.map((x) => {
                                        const c = (window.BioCultureI18n?.content(x)) || x[lang] || x.pt;
                                        const atual = x.id === n.id;
                                        const t0 = String(c.titulo || "").replace(/^[^:]+:\s*/, ""), t = t0.charAt(0).toUpperCase() + t0.slice(1);
                                        const when = x.evento ? fmtData(x.evento.data) : (window.BioCultureI18n?.date(x.data) || x.data || "");
                                        const lab = (eng ? "Part " : "Parte ") + (rom[x.serie.parte] || x.serie.parte);
                                        const inner = `<span class="serie-parte">${safeE(lab)}</span><span class="serie-titulo">${safeE(t)}</span><span class="serie-data">${safeE(atual ? (eng ? "You are reading this" : "Está a ler esta") : when)}</span>`;
                                        return `<li${atual ? ' class="atual" aria-current="page"' : ""}>${atual ? inner : `<a href="/observatorio/noticia-detalhe?id=${encodeURIComponent(x.id)}">${inner}</a>`}</li>`;
                                    }).join("");
                                    document.getElementById("news-serie").hidden = false;
                                }
                            }
                        })();

                        // «Continuar no bioCulture»: leitura do tema e passos práticos ligados a esta notícia.
                        const english = lang === "en";
                        const links = window.BioCultureNews?.related(n) || [];
                        const nextBox = document.getElementById("news-next");
                        if (links.length) {
                            document.getElementById("news-next-title").textContent = english ? "Continue on bioCulture" : "Continuar no bioCulture";
                            const kinds = { read: english ? "Read the territory" : "Ler o território", act: english ? "Take action" : "Passar à ação" };
                            const safe = (text) => String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
                            document.getElementById("news-next-list").innerHTML = links.map((link) =>
                                `<li><a href="${safe(link.href)}" data-kind="${link.kind}"><small>${kinds[link.kind]}</small><span>${safe(link.title)}</span></a></li>`
                            ).join("");
                            nextBox.hidden = false;
                        } else {
                            nextBox.hidden = true;
                        }


                        document.getElementById("source-name-top").innerText = n.fonte || "";
                        
                        const catEl = document.getElementById("cat");
                        const translatedCategory = typeof window.BioCultureI18n?.category === "function"
                            ? window.BioCultureI18n.category(n.categoria)
                            : n.categoria;
                        const actualidadeLabel = lang === "en" ? "Current affairs" : "Atualidade";
                        catEl.innerText = `${actualidadeLabel} - ${(translatedCategory || "Geral")}${serieLabel ? " - " + serieLabel : ""}`.toUpperCase();
                        if (catColors[n.categoria]) catEl.style.color = catColors[n.categoria];

                        let domain = "";
                        try { domain = new URL(n.url).hostname; } catch (e) { domain = "biocultura.net"; }
                        const forcedLogo = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;

                        ["source-logo", "footer-logo"].forEach((logoId) => {
                            const logoElement = document.getElementById(logoId);
                            logoElement.onerror = () => {
                                if (logoElement.src !== forcedLogo) logoElement.src = forcedLogo;
                            };
                            logoElement.src = n.logo || forcedLogo;
                            logoElement.alt = n.fonte
                                ? (lang === "en" ? `${n.fonte} logo` : `Logótipo ${n.fonte}`)
                                : (lang === "en" ? "Source logo" : "Logótipo da fonte");
                        });
                        document.getElementById("official-link").href = n.url || "#";
                        document.getElementById("footer-source").innerText = n.fonte || "";
                        document.getElementById("footer-date").innerText = window.BioCultureI18n?.date(n.data) || n.data || "";

                        // --- ESTA É A PARTE QUE FALTA ---
                        // Força o motor de tradução a processar as novas tags data-i18n do HTML
                        if (window.BioCultureI18n && typeof window.BioCultureI18n.updateDOM === 'function') {
                            window.BioCultureI18n.updateDOM();
                        }

                    } else {
                        // Notícia que já não existe (retirada ou arquivada): vai para a listagem, em vez de ficar uma página «não encontrada» com código 200 (soft 404 no Google).
                        semIndexar();
                        window.location.replace("/observatorio/noticias"+(window.BioCultureLanguageStore?.read() === "en" ? "?lang=en" : ""));
                        document.getElementById("loading").classList.add("error-state");
                        document.getElementById("loading").innerHTML = 
                            lang === "en" ? "<strong>News item not found.</strong>" : "<strong>Notícia não encontrada.</strong>";
                    }
                } catch (e) {
                    semIndexar();
                    console.error("Erro técnico:", e);
                    document.getElementById("loading").classList.add("error-state");
                    document.getElementById("loading").innerHTML = "<strong>Erro ao carregar.</strong>";
                }
            }

            fetch("/sidebar-content.html").then((r) => r.text()).then((html) => {
                document.getElementById("sidebar").innerHTML = html;
                carregarNoticia();
            });
