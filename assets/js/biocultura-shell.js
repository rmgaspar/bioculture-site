const BioCultureLanguageStore = (() => {
    const key = "selected_lang";
    const valid = new Set(["pt", "en"]);

    function cookieValue() {
        const match = document.cookie.match(/(?:^|;\s*)bioculture_lang_v2=([^;]+)/);
        return match ? decodeURIComponent(match[1]) : "";
    }

    function read() {
        const parameter = new URLSearchParams(window.location.search).get("lang");
        if (valid.has(parameter)) {
            write(parameter);
            return parameter;
        }
        let local = "";
        try { local = window.localStorage.getItem(key) || ""; } catch (_) {}
        const cookie = cookieValue();
        const value = valid.has(cookie) ? cookie : valid.has(local) ? local : "pt";
        write(value);
        return value;
    }

    function write(value) {
        const lang = valid.has(value) ? value : "pt";
        try { window.localStorage.setItem(key, lang); } catch (_) {}
        const rootDomainMatch = /(?:^|\.)(bioculture\.(?:net|pt))$/i.exec(location.hostname);
        const domain = rootDomainMatch ? `; Domain=.${rootDomainMatch[1]}` : "";
        document.cookie = `bioculture_lang_v2=${encodeURIComponent(lang)}; Path=/; Max-Age=31536000; SameSite=Lax${domain}${location.protocol === "https:" ? "; Secure" : ""}`;
        document.documentElement.lang = lang;
        return lang;
    }

    return Object.freeze({ read, write });
})();

window.BioCultureLanguageStore = BioCultureLanguageStore;

let regionsPromise;

const state = { lang: "pt" };

const clean = (s) =>
    String(s || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

const get = (id) => document.getElementById(id);

async function regions() {
    if (!regionsPromise) {
        regionsPromise = (async () => {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 15000);
            try {
                const response = await fetch("/data/localidades.json", { signal: controller.signal });
                if (!response.ok) throw Error("localidades");
                const data = await response.json();
                if (!Array.isArray(data) || !data.length) throw Error("localidades");
                return data;
            } finally {
                clearTimeout(timeout);
            }
        })().catch((error) => { regionsPromise = null; throw error; });
    }
    return regionsPromise;
}

function value(obj, path) {
    return path.split(".").reduce((o, k) => o && o[k], obj);
}

async function applyLanguage(lang) {
    const requested = lang || BioCultureLanguageStore.read();
    state.lang = requested === "en" ? "en" : "pt";

    if (requested !== state.lang) {
        BioCultureLanguageStore.write(state.lang);
    }

    try {
        const r = await fetch("/assets/lang/" + state.lang + ".json?v=14", { cache: "no-cache" });
        if (!r.ok) throw Error("lang");

        const t = await r.json();

        document.querySelectorAll("[data-i18n]").forEach((node) => {
            const v = value(t, node.dataset.i18n);
            if (v) node.textContent = v;
        });

        document.querySelectorAll("[data-i18n-html]").forEach((node) => {
            const v = value(t, node.dataset.i18nHtml);
            if (v) node.innerHTML = v;
        });

        document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
            const v = value(t, node.dataset.i18nPlaceholder);
            if (v) node.placeholder = v;
        });

        document.querySelectorAll("[data-i18n-title]").forEach((node) => {
            const v = value(t, node.dataset.i18nTitle);
            if (v) {
                node.title = v;
                node.setAttribute("aria-label", v);
            }
        });

        const select = get("lang-selector");
        if (select) select.value = state.lang;
    } catch (e) {
        console.warn("Idioma indisponível", e);
    }
}

function setLanguage(lang) {
    const selected = lang === "en" ? "en" : "pt";
    BioCultureLanguageStore.write(selected);
    const target = new URL(window.location.href);
    if (selected === "en") target.searchParams.set("lang", "en");
    else target.searchParams.delete("lang");
    window.location.assign(target.href);
}

function bindLanguageSelector() {
    const select = get("lang-selector");
    if (!select || select.dataset.biocultureLanguageBound === "true") return;
    select.dataset.biocultureLanguageBound = "true";
    select.value = BioCultureLanguageStore.read();
}

function status(text) {
    const node = get("bio-location-status");
    if (node) node.textContent = text || "";
}

function choose(item) {
    try { localStorage.setItem("biocultura_region", String(item.id)); }
    catch (_) {
        status(state.lang === "pt" ? "Permita o armazenamento deste site para guardar a localidade." : "Allow site storage to save the location.");
        return;
    }
    closeResults();

    try { localStorage.setItem("biocultura_region_nome", String(item.titulo || "")); } catch (_) {}
    const input = get("loc-search-input");
    if (input) input.value = item.titulo;

    const dropdown = get("loc-dropdown");
    if (dropdown) dropdown.style.display = "none";

    document.dispatchEvent(
        new CustomEvent("biocultura:region-change", {
            detail: item,
        })
    );

    location.reload();
}

let timer;
let searchVersion = 0;
function closeResults() {
    searchVersion++;
    clearTimeout(timer);
    const dropdown = get("loc-dropdown");
    if (dropdown) dropdown.style.display = "none";
    get("loc-search-input")?.setAttribute("aria-expanded", "false");
}
function matchingRegions(data, query) {
    const terms = clean(query).trim().split(/\s+/).filter(Boolean);
    return data.filter(item => {
        const label = clean([item.titulo, item.concelho, item.distrito].filter(Boolean).join(" "));
        return terms.every(term => label.includes(term));
    }).sort((a, b) => Number(clean(b.titulo) === clean(query).trim()) - Number(clean(a.titulo) === clean(query).trim()) ||
        Number(clean(b.titulo).startsWith(clean(query).trim())) - Number(clean(a.titulo).startsWith(clean(query).trim()))).slice(0, 10);
}

function search(query) {
    clearTimeout(timer);
    const version = ++searchVersion;

    timer = setTimeout(async () => {
        const dropdown = get("loc-dropdown");
        if (!dropdown) return;

        const q = clean(query).trim();
        if (q.length < 2) {
            closeResults();
            status("");
            return;
        }

        status(state.lang === "pt" ? "A procurar localidade…" : "Searching locations…");
        try {
            const data = await regions();
            if (version !== searchVersion) return;
            const found = matchingRegions(data, q);

            dropdown.innerHTML = "";

            found.forEach((item) => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "bio-res-item";
                button.setAttribute("role", "option");
                button.innerHTML = "<strong></strong><small></small>";

                button.querySelector("strong").textContent = item.titulo;
                const properName = window.BioCultureRegion?.properName || ((value) => value);
                button.querySelector("small").textContent = [
                    properName(item.concelho),
                    properName(item.distrito),
                ]
                    .filter(Boolean)
                    .join(" · ");

                button.onclick = () => choose(item);
                dropdown.appendChild(button);
            });

            dropdown.style.display = found.length ? "block" : "none";
            get("loc-search-input")?.setAttribute("aria-expanded", String(Boolean(found.length)));

            status(
                found.length
                    ? ""
                    : state.lang === "pt"
                      ? "Localidade não encontrada."
                      : "No location found."
            );
        } catch (e) {
            if (version !== searchVersion) return;
            closeResults();
            status(
                state.lang === "pt"
                    ? "Não foi possível carregar as localidades."
                    : "Locations could not be loaded."
            );
        }
    }, 180);
}

function coordinates(item) {
    const lat = item?.latitude ?? item?.lat;
    const lon = item?.longitude ?? item?.lon;
    if (lat === null || lon === null || lat === undefined || lon === undefined ||
        String(lat).trim() === "" || String(lon).trim() === "") return null;
    const latitude = Number(lat), longitude = Number(lon);
    return Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
        Number.isFinite(longitude) && Math.abs(longitude) <= 180 ? { latitude, longitude } : null;
}

function distance(a, b) {
    const target = coordinates(b);
    if (!target) return Number.POSITIVE_INFINITY;

    const r = Math.PI / 180;
    const R = 6371;
    const dLat = (target.latitude - Number(a.latitude)) * r;
    const dLon = (target.longitude - Number(a.longitude)) * r;
    const q =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(Number(a.latitude) * r) *
            Math.cos(target.latitude * r) *
            Math.sin(dLon / 2) ** 2;

    const clamped = Math.max(0, Math.min(1, q));
    return R * 2 * Math.atan2(Math.sqrt(clamped), Math.sqrt(1 - clamped));
}

async function locate(button) {
    if (get("btn-gps-trigger")?.disabled) return;
    closeResults();
    state.lang = BioCultureLanguageStore.read() === "en" ? "en" : "pt";

    if (!navigator.geolocation || !window.isSecureContext) {
        status(
            state.lang === "pt"
                ? "A localização exige HTTPS ou localhost e autorização do navegador."
                : "Location requires HTTPS or localhost and browser permission."
        );
        return;
    }

    const trigger = button || get("btn-gps-trigger");
    if (trigger) {
        trigger.disabled = true;
        trigger.setAttribute("aria-busy", "true");
    }

    status(
        state.lang === "pt"
            ? "A obter a tua localização…"
            : "Getting your location…"
    );

    try { navigator.geolocation.getCurrentPosition(
        async (position) => {
            try {
                const data = (await regions()).filter(coordinates);
                const point = coordinates(position.coords);
                if (!point) throw Error("coordinates");
                const nearest = data.reduce(
                    (best, item) =>
                        !best || distance(point, item) < distance(point, best)
                            ? item
                            : best,
                    null
                );

                if (nearest && distance(point, nearest) > 50) {
                    status(state.lang === "pt" ? "Sem localidade próxima no inventário português. Pesquisa uma localidade manualmente." : "No nearby location in the Portuguese inventory. Search manually.");
                } else if (nearest) {
                    status(
                        state.lang === "pt"
                            ? `Localização aproximada: ${nearest.titulo}`
                            : `Approximate location: ${nearest.titulo}`
                    );
                    choose(nearest);
                } else {
                    status(state.lang === "pt" ? "Sem correspondência territorial." : "No territorial match.");
                }
            } catch (e) {
                status(
                    state.lang === "pt"
                        ? "Não foi possível consultar as localidades."
                        : "Locations could not be loaded."
                );
            } finally {
                if (trigger) {
                    trigger.disabled = false;
                    trigger.removeAttribute("aria-busy");
                }
            }
        },
        (error) => {
            const messages = state.lang === "pt"
                ? {
                    1: "Autorize a localização nas definições deste site.",
                    2: "O dispositivo não conseguiu determinar a localização. Pode pesquisar a localidade manualmente.",
                    3: "A localização demorou demasiado. Tente novamente ou pesquisa a localidade.",
                }
                : {
                    1: "Allow location access in this site's settings.",
                    2: "The device could not determine your location. You can search manually.",
                    3: "Location timed out. Try again or search manually.",
                };
            status(messages[error.code] || (state.lang === "pt"
                ? "Não foi possível obter a localização."
                : "Location could not be obtained."));
            if (trigger) {
                trigger.disabled = false;
                trigger.removeAttribute("aria-busy");
            }
        },
        {
            enableHighAccuracy: false,
            timeout: 20000,
            maximumAge: 300000,
        }
    );
    } catch (_) {
        status(state.lang === "pt" ? "Não foi possível iniciar o GPS. Pesquisa a localidade ou verifica a permissão do navegador." : "GPS could not start. Search manually or check browser permission.");
        if (trigger) { trigger.disabled = false; trigger.removeAttribute("aria-busy"); }
    }
}

function active() {
    const path = location.pathname.replace(/\/$/, "/index.html");

    document.querySelectorAll(".bio-nav-group a").forEach((a) => {
        const match = new URL(a.href, location.origin).pathname === path;
        a.classList.toggle("active", match);

        if (match) {
            const group = a.closest("details");
            if (group) group.open = true;
        }
    });
}

function alignment() {
    if (document.querySelector("link[data-biocultura-alignment]")) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/assets/css/biocultura-alignment.css?v=16";
    link.dataset.bioculturaAlignment = "true";
    document.head.appendChild(link);
}

let interactionsBound = false;
let sidebarObserver = null;
let refreshScheduled = false;

function scheduleRefresh() {
    if (refreshScheduled) return;
    refreshScheduled = true;
    window.requestAnimationFrame(async () => {
        refreshScheduled = false;
        active();
        await applyLanguage(BioCultureLanguageStore.read());
        bindLanguageSelector();

        let saved = "";
        try { saved = localStorage.getItem("biocultura_region") || ""; } catch (_) {}
        if (!saved) return;
        try {
            // Só o nome da localidade: lê o ficheiro pequeno da região (o mesmo que as páginas usam)
            // em vez do inventário completo de localidades (~540 KB), que fica para a pesquisa e o GPS.
            const rows = window.BioCultureRegion
                ? await window.BioCultureRegion.load({ fallback: false })
                : (await regions()).filter((x) => String(x.id) === String(saved));
            const item = rows && rows[0];
            const input = get("loc-search-input");
            if (item) { try { localStorage.setItem("biocultura_region_nome", String(item.titulo || "")); } catch (_) {} }
            if (item && input && !input.value) input.value = item.titulo;
        } catch (_) {}
    });
}

function bindInteractions() {
    if (interactionsBound) return;
    interactionsBound = true;

    document.addEventListener("click", (event) => {
        const trigger = event.target.closest?.("#btn-gps-trigger");
        if (trigger) {
            event.preventDefault();
            event.stopImmediatePropagation();
            locate(trigger);
            return;
        }

        const dropdown = get("loc-dropdown");
        if (dropdown && !event.target.closest?.(".bio-location")) {
            closeResults();
        }
    }, true);

    document.addEventListener("keydown", (event) => {
        if (!event.target.closest?.(".bio-location")) return;
        const buttons = [...(get("loc-dropdown")?.querySelectorAll("button") || [])];
        if (event.key === "Escape") { closeResults(); get("loc-search-input")?.focus(); return; }
        if (get("loc-dropdown")?.style.display !== "block" || !buttons.length) return;
        const index = buttons.indexOf(document.activeElement);
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const next = event.key === "ArrowDown" ? (index + 1) % buttons.length : (index <= 0 ? buttons.length - 1 : index - 1);
            buttons[next].focus();
        } else if (event.key === "Enter" && event.target.id === "loc-search-input") {
            event.preventDefault(); buttons[0].click();
        }
    });

    document.addEventListener("input", (event) => {
        if (event.target?.id !== "loc-search-input") return;
        event.stopImmediatePropagation();
        search(event.target.value);
    }, true);

    // Ao clicar na barra, o nome da localidade guardada desaparece e fica a indicação para escolher outra;
    // se sais sem escolher, o nome volta. Enquanto não clicas, o nome fica como está.
    let carregaNaLista = false;
    document.addEventListener("pointerdown", (event) => {
        if (event.target.closest?.(".bio-dropdown")) carregaNaLista = true;
    }, true);
    document.addEventListener("pointerup", () => { setTimeout(() => { carregaNaLista = false; }, 600); }, true);
    document.addEventListener("focusin", (event) => {
        const input = event.target;
        if (input?.id !== "loc-search-input" || input.dataset.editar || !input.value) return;
        input.dataset.guardado = input.value;
        input.dataset.pergunta = input.placeholder;
        input.dataset.editar = "1";
        input.value = "";
        input.placeholder = state.lang === "pt" ? "Escolher outra localidade…" : "Choose another place…";
        closeResults();
    });
    document.addEventListener("focusout", (event) => {
        const input = event.target;
        if (input?.id !== "loc-search-input" || !input.dataset.editar) return;
        setTimeout(() => {
            if (carregaNaLista || document.activeElement?.closest?.(".bio-location")) return;
            input.value = input.dataset.guardado;
            input.placeholder = input.dataset.pergunta;
            delete input.dataset.editar; delete input.dataset.guardado; delete input.dataset.pergunta;
            closeResults();
            status("");
        }, 180);
    });
}

function observeSidebar() {
    if (sidebarObserver || !document.body) return;
    sidebarObserver = new MutationObserver((mutations) => {
        if (mutations.some((mutation) =>
            Array.from(mutation.addedNodes).some((node) =>
                node.nodeType === Node.ELEMENT_NODE &&
                (node.matches?.(".bio-shell") || node.querySelector?.(".bio-shell"))
            )
        )) scheduleRefresh();
    });
    sidebarObserver.observe(document.body, { childList: true, subtree: true });
}

async function init() {
    window.BioCultureShell = {
        init,
        setLanguage,
        search,
        locate,
        choose,
    };

    alignment();
    bindInteractions();
    observeSidebar();
    scheduleRefresh();
}

window.BioCultureShell = {
    init,
    setLanguage,
    search,
    locate,
    choose,
};

export { init, setLanguage, search, locate, choose };
