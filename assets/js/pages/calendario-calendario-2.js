
            let locationsDB = [],
                pragasDB = [],
                floraDB = [],
                faunaDB = [],
                dicasDB = [],
                campoDB = [],
                dicasFotos = {},
                horticolasDB = {},
                infoGlobal = null,
                weatherNow = null;
            let viewedDate = new Date(), catalogLimit = 12, pestCatalogLimit = 12;
            const PEST_GROUPS = [
                { id: "all", pt: "Todos", en: "All" },
                { id: "horticolas", pt: "Hortícolas", en: "Vegetable garden" },
                { id: "pomares", pt: "Pomares e fruta", en: "Orchards and fruit" },
                { id: "vinha", pt: "Vinha", en: "Vineyard" },
                { id: "ornamentais", pt: "Plantas ornamentais e floresta", en: "Ornamentals and forestry" },
                { id: "flora-invasora", pt: "Flora invasora", en: "Invasive flora" },
                { id: "fauna-invasora", pt: "Fauna invasora", en: "Invasive fauna" },
            ];
            const WEEK_PALETTE = [
                { color: "#2f6f9e", bg: "#eaf4fb" },
                { color: "#4c7a34", bg: "#eef4e9" },
                { color: "#a66f50", bg: "#f7ede4" },
                { color: "#3f7373", bg: "#e9f3f2" },
            ];
            /* Um desenho por tarefa (24×24, traço): lupa com rebento, rotação, abrigo, pá, rebentos em etapas, campânula, abelha,
               regador, gota sobre o solo, palha sobre a terra, cesto, sombrinha, pacote de sementes, erva de cobertura, compostor, vala com chuva. */
            const WEEK_ICONS = {
                observe: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/><path d="M10.5 13.8V9.6"/><path d="M10.5 11.2c-1.7 0-2.8-1.1-2.8-2.5 1.7 0 2.8 1.1 2.8 2.5Z"/>',
                cycle: '<path d="M5 12a7 7 0 0 1 12-4.9"/><path d="M19 12a7 7 0 0 1-12 4.9"/><path d="M17 3.5v3.6h-3.6"/><path d="M7 20.5v-3.6h3.6"/>',
                habitat: '<path d="M4 11 12 4l8 7"/><path d="M6 10v9.5h12V10"/><circle cx="12" cy="14.2" r="2"/><path d="M8 21.5h8"/>',
                tools: '<path d="M12 3v8"/><path d="M9 3h6"/><path d="M8 11h8v4.5c0 3-2 5-4 5.5-2-.5-4-2.5-4-5.5Z"/>',
                stages: '<path d="M3 20.5h18"/><path d="M6 20.5v-4"/><circle cx="6" cy="14.8" r="1.6"/><path d="M12 20.5v-8"/><path d="M12 12.5c-2.3 0-3.7-1.5-3.7-3.5 2.3 0 3.7 1.5 3.7 3.5Z"/><path d="M18 20.5V8"/><path d="M18 8c-2.5 0-4-1.7-4-3.7 2.5 0 4 1.7 4 3.7Z"/><path d="M18 11c2.3 0 3.4-1.4 3.4-3.2-2.3 0-3.4 1.4-3.4 3.2Z"/>',
                cloche: '<path d="M3 20.5h18"/><path d="M5 20.5a7 7 0 0 1 14 0"/><path d="M12 20.5v-5"/><path d="M12 15.5c-2 0-3.2-1.3-3.2-3 2 0 3.2 1.3 3.2 3Z"/><path d="M12 14.5c1.8 0 2.8-1.1 2.8-2.6-1.8 0-2.8 1.1-2.8 2.6Z"/>',
                bee: '<ellipse cx="12" cy="14" rx="4.5" ry="3.5"/><path d="M10 10.7v6.6"/><path d="M14 10.7v6.6"/><path d="M9.5 10.5c-2.5-1.5-2.5-5 .5-5.5 1 1.5.8 3.8-.5 5.5Z"/><path d="M14.5 10.5c2.5-1.5 2.5-5-.5-5.5-1 1.5-.8 3.8.5 5.5Z"/>',
                can: '<path d="M4.5 10.5h9.5v7.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5Z"/><path d="M6.5 10.5c0-3 1.7-4.3 3.7-4.3s3.3 1.3 3.3 4.3"/><path d="M14 14l5.5-4"/><path d="M18.3 7.6l3 3"/><path d="M20 14.5v1.5"/><path d="M22 13v1.2"/>',
                moisture: '<path d="M12 3s-4 4.6-4 7.2a4 4 0 0 0 8 0C16 7.6 12 3 12 3Z"/><path d="M3 15h18v6H3Z"/><circle cx="7" cy="18" r=".6"/><circle cx="12" cy="18.8" r=".6"/><circle cx="17" cy="18" r=".6"/>',
                mulch: '<path d="M3 15.5h18V21H3Z"/><path d="M4.5 13l3-2.2M9.5 13l3-2.2M14.5 13l3-2.2M19 12.2l1.5-1.2"/><path d="M5 8l3-2.2M10 8l3-2.2M15 8l3-2.2"/>',
                basket: '<path d="M4 11h16l-1.6 8.2a2 2 0 0 1-2 1.6H7.6a2 2 0 0 1-2-1.6Z"/><circle cx="9.5" cy="7.8" r="2.2"/><circle cx="14.8" cy="7.2" r="2.2"/><path d="M5 15.2h14"/>',
                shade: '<path d="M3.5 13a8.5 8.5 0 0 1 17 0Z"/><path d="M12 13v6.5a2 2 0 0 1-4 0"/><path d="M12 4.5V3"/>',
                packet: '<path d="M6.5 3.5h11v17h-11Z"/><path d="M6.5 8h11"/><path d="M12 11.2c2.2 1.6 2.2 5 0 6.6-2.2-1.6-2.2-5 0-6.6Z"/>',
                cover: '<path d="M3 20.5h18"/><path d="M6 20.5c0-4 .5-7 2.2-10"/><path d="M12 20.5V7"/><path d="M18 20.5c0-4-.5-7-2.2-10"/><path d="M9 20.5c-.2-2.5-1-4.5-2.2-6"/><path d="M15 20.5c.2-2.5 1-4.5 2.2-6"/>',
                compost: '<path d="M5 8h14l-1.4 12.5H6.4Z"/><path d="M4 8h16"/><path d="M8.3 12h7.4"/><path d="M8 16h8"/><path d="M12 5.2c-1.8 0-3-1.2-3-2.7 1.8 0 3 1.2 3 2.7Z"/>',
                infiltrate: '<path d="M7 3.5s-1.7 2-1.7 3.2a1.7 1.7 0 0 0 3.4 0C8.7 5.5 7 3.5 7 3.5Z"/><path d="M12 2s-1.7 2-1.7 3.2a1.7 1.7 0 0 0 3.4 0C13.7 4 12 2 12 2Z"/><path d="M17 3.5s-1.7 2-1.7 3.2a1.7 1.7 0 0 0 3.4 0C18.7 5.5 17 3.5 17 3.5Z"/><path d="M3 13h5l2.5 6h3L16 13h5"/>',
                prune: '<circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="18" r="2.5"/><path d="M8.7 16.2 17 4"/><path d="M15.3 16.2 7 4"/>',
                graft: '<path d="M12 21v-8"/><path d="M12 13 6.5 5"/><path d="M12 13l5.5-8"/><path d="M9.5 13h5"/><path d="M5 5c1.8-.2 2.8.5 3.2 1.6"/>',
                weed: '<path d="M4 21 13.5 8.5"/><path d="M13 5.5l5.5 4 2-2.5-5.5-4Z"/><path d="M3 21h8"/>',
            };
            /* A cor segue o assunto: azul para a água, verde para o que cresce, argila para solo e materiais, âmbar para a vida útil e a colheita, verde-azulado para observar e planear. */
            const WEEK_TONES = {
                blue: { color: "#2f6f9e", bg: "#eaf4fb" },
                green: { color: "#4c7a34", bg: "#eef4e9" },
                clay: { color: "#a66f50", bg: "#f7ede4" },
                amber: { color: "#a8730d", bg: "#fbf2dc" },
                teal: { color: "#3f7373", bg: "#e9f3f2" },
            };
            const WEEK_TONE_OF = { observe: "teal", cycle: "teal", habitat: "amber", tools: "clay", stages: "green", cloche: "green", bee: "amber", can: "blue", moisture: "blue", mulch: "clay", basket: "amber", shade: "amber", packet: "amber", cover: "green", compost: "clay", infiltrate: "blue", prune: "green", graft: "green", weed: "clay" };
            /* Trabalhos de campo (data/trabalhos-campo.json): o desenho vem do tipo de trabalho, não do título. */
            const CAMPO_ICON = { "podar-vinha": "prune", "podar-fruto-inverno": "prune", "podar-oliveira": "prune", "podar-ameixeira": "prune", "poda-verde-amendoeira": "prune", "desladroar-vinha": "prune", "colher-garfos": "graft", "enxertar-garfo": "graft", "enxertar-borbulha": "graft", "cortar-infestantes": "weed", "mobilizar-solo-outono": "tools", "apanhar-azeitona": "basket", "preparar-vindima": "basket", "vindimar": "basket" };
            const campoHref = (task) => task.href || (task.tecnica ? `/services/tecnicas.html#tecnica-${encodeURIComponent(task.tecnica)}` : "");
            function weekKey(title) {
                const t = normalize(title);
                if (/observar/.test(t)) return "observe";
                if (/rotac|planear/.test(t)) return "cycle";
                if (/habitat/.test(t)) return "habitat";
                if (/ferramenta/.test(t)) return "tools";
                if (/por etapas/.test(t)) return "stages";
                if (/proteger/.test(t)) return "cloche";
                if (/acolher|auxiliar/.test(t)) return "bee";
                if (/verificar rega/.test(t)) return "can";
                if (/humidade/.test(t)) return "moisture";
                if (/infiltra/.test(t)) return "infiltrate";
                if (/guardar sement/.test(t)) return "packet";
                if (/coberturas/.test(t)) return "cover";
                if (/cobrir/.test(t)) return "mulch";
                if (/colher/.test(t)) return "basket";
                if (/sombra/.test(t)) return "shade";
                if (/compost/.test(t)) return "compost";
                return "stages";
            }
            const weekIcon = (title) => WEEK_ICONS[weekKey(title)];
            const PRACTICE_COLORS = {
                "Solo e cobertura": "#6b8f47",
                "Compostagem e húmus": "#8a5a3c",
                "Planeamento e fertilidade": "#a66f50",
                "Água e irrigação": "#2f6f9e",
                "Sementeiras e propagação": "#4c7a34",
                "Sementes e diversidade genética": "#7d3350",
                "Biodiversidade funcional": "#1e8449",
                "Prevenção sem pesticidas": "#c9762f",
                "Árvores e sistemas perenes": "#3f7373",
            };
            // O texto vem traduzido em inglês, por isso a categoria é reconhecida nas duas línguas.
            const PRACTICE_SLUG = { "Solo e cobertura": "solo", "Soil and cover": "solo","Compostagem e húmus": "compostagem", "Composting and humus": "compostagem","Planeamento e fertilidade": "planeamento", "Planning and fertility": "planeamento","Água e irrigação": "agua", "Water and irrigation": "agua","Sementeiras e propagação": "sementeiras", "Sowing and propagation": "sementeiras","Sementes e diversidade genética": "sementes", "Seeds and genetic diversity": "sementes","Biodiversidade funcional": "biodiversidade", "Functional biodiversity": "biodiversidade","Prevenção sem pesticidas": "prevencao", "Prevention without pesticides": "prevencao","Árvores e sistemas perenes": "perenes", "Trees and perennial systems": "perenes" };
            const PRACTICE_COLOR_OF = { solo: "#6b8f47", compostagem: "#8a5a3c", planeamento: "#a66f50", agua: "#2f6f9e", sementeiras: "#4c7a34", sementes: "#7d3350", biodiversidade: "#1e8449", prevencao: "#c9762f", perenes: "#3f7373" };
            const months = [
                "janeiro",
                "fevereiro",
                "março",
                "abril",
                "maio",
                "junho",
                "julho",
                "agosto",
                "setembro",
                "outubro",
                "novembro",
                "dezembro",
            ];
            const normalize = (value) =>
                String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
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
            const format = (value) => new Intl.NumberFormat("pt-PT").format(value);
            const isEn = () => !!window.BioCultureI18n?.isEnglish;
            const monthsEn = [
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December",
            ];

            // A chave da estação vem do módulo partilhado (assets/js/biocultura-seasonal.js); aqui só ficam os textos.
            function seasonFor(month, day = 15) {
                const en = isEn();
                const key = window.BioCulturaSeasonal.seasonKey(month, day);
                const texts = en
                    ? {
                        inverno: { name: "Winter", emoji: "❄️", cue: "typically cold", note: "Plan, protect the soil and make the most of the right windows for woody plantings." },
                        primavera: { name: "Spring", emoji: "🌱", cue: "temperatures rising", note: "Fast growth season: sow in stages, watch young plants and support pollinators." },
                        verao: { name: "Summer", emoji: "☀️", cue: "typically hot and dry", note: "Manage water, shade and cover; harvest often and watch for signs of stress." },
                        outono: { name: "Autumn", emoji: "🍂", cue: "temperatures falling", note: "Harvest, save seeds, start cover crops and prepare the soil without leaving it bare." },
                    }
                    : {
                        inverno: { name: "Inverno", emoji: "❄️", cue: "tipicamente frio", note: "Planear, proteger o solo e aproveitar os períodos adequados para plantações lenhosas." },
                        primavera: { name: "Primavera", emoji: "🌱", cue: "temperaturas a subir", note: "Época de crescimento rápido: semear por etapas, vigiar jovens plantas e favorecer polinizadores." },
                        verao: { name: "Verão", emoji: "☀️", cue: "tipicamente quente e seco", note: "Gerir água, sombra e cobertura; colher com frequência e observar sinais de stress." },
                        outono: { name: "Outono", emoji: "🍂", cue: "temperaturas a descer", note: "Colher, guardar sementes, iniciar coberturas e preparar o solo sem o deixar exposto." },
                    };
                return { key, ...texts[key] };
            }

            function moonInfo(date) {
                const en = isEn();
                const known = Date.UTC(2000, 0, 6, 18, 14), cycle = 29.53058867;
                let age = ((date.getTime() - known) / 86400000) % cycle;
                if (age < 0) age += cycle;
                if (age < 1.85 || age > 27.68) return { name: en ? "New moon" : "Lua nova", cls: "new", emoji: "🌑" };
                if (age < 5.54) return { name: en ? "Waxing crescent" : "Crescente inicial", cls: "", emoji: "🌒" };
                if (age < 9.23) return { name: en ? "First quarter" : "Quarto crescente", cls: "quarter", emoji: "🌓" };
                if (age < 12.92) return { name: en ? "Waxing gibbous" : "Crescente gibosa", cls: "", emoji: "🌔" };
                if (age < 16.61) return { name: en ? "Full moon" : "Lua cheia", cls: "full", emoji: "🌕" };
                if (age < 20.30) return { name: en ? "Waning gibbous" : "Minguante gibosa", cls: "", emoji: "🌖" };
                if (age < 23.99) return { name: en ? "Last quarter" : "Quarto minguante", cls: "quarter", emoji: "🌗" };
                return { name: en ? "Waning crescent" : "Minguante final", cls: "", emoji: "🌘" };
            }

            // Códigos WMO devolvidos pela API Open-Meteo (sem chave, gratuita).
            const WEATHER_CODES_PT = {
                0: ["☀️", "Céu limpo"], 1: ["🌤️", "Céu quase limpo"], 2: ["⛅", "Parcialmente nublado"],
                3: ["☁️", "Encoberto"], 45: ["🌫️", "Nevoeiro"], 48: ["🌫️", "Nevoeiro"],
                51: ["🌦️", "Chuvisco fraco"], 53: ["🌦️", "Chuvisco"], 55: ["🌦️", "Chuvisco forte"],
                56: ["🌧️", "Chuvisco gelado"], 57: ["🌧️", "Chuvisco gelado"],
                61: ["🌧️", "Chuva fraca"], 63: ["🌧️", "Chuva"], 65: ["🌧️", "Chuva forte"],
                66: ["🌧️", "Chuva gelada"], 67: ["🌧️", "Chuva gelada"],
                71: ["🌨️", "Neve fraca"], 73: ["🌨️", "Neve"], 75: ["🌨️", "Neve forte"], 77: ["🌨️", "Grãos de neve"],
                80: ["🌦️", "Aguaceiros fracos"], 81: ["🌦️", "Aguaceiros"], 82: ["🌧️", "Aguaceiros fortes"],
                85: ["🌨️", "Aguaceiros de neve"], 86: ["🌨️", "Aguaceiros de neve"],
                95: ["⛈️", "Trovoada"], 96: ["⛈️", "Trovoada com granizo"], 99: ["⛈️", "Trovoada com granizo"],
            };
            const WEATHER_CODES_EN = {
                0: ["☀️", "Clear sky"], 1: ["🌤️", "Mostly clear sky"], 2: ["⛅", "Partly cloudy"],
                3: ["☁️", "Overcast"], 45: ["🌫️", "Fog"], 48: ["🌫️", "Fog"],
                51: ["🌦️", "Light drizzle"], 53: ["🌦️", "Drizzle"], 55: ["🌦️", "Heavy drizzle"],
                56: ["🌧️", "Freezing drizzle"], 57: ["🌧️", "Freezing drizzle"],
                61: ["🌧️", "Light rain"], 63: ["🌧️", "Rain"], 65: ["🌧️", "Heavy rain"],
                66: ["🌧️", "Freezing rain"], 67: ["🌧️", "Freezing rain"],
                71: ["🌨️", "Light snow"], 73: ["🌨️", "Snow"], 75: ["🌨️", "Heavy snow"], 77: ["🌨️", "Snow grains"],
                80: ["🌦️", "Light showers"], 81: ["🌦️", "Showers"], 82: ["🌧️", "Heavy showers"],
                85: ["🌨️", "Snow showers"], 86: ["🌨️", "Snow showers"],
                95: ["⛈️", "Thunderstorm"], 96: ["⛈️", "Thunderstorm with hail"], 99: ["⛈️", "Thunderstorm with hail"],
            };
            function describeWeather(code) {
                const [emoji, label] = (isEn() ? WEATHER_CODES_EN : WEATHER_CODES_PT)[code] || ["🌡️", isEn() ? "No description" : "Sem descrição"];
                return { emoji, label };
            }
            async function fetchWeather() {
                const lat = infoGlobal?.lat, lon = infoGlobal?.lon;
                if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
                try {
                    const response = await fetch(
                        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`,
                    );
                    if (!response.ok) throw new Error("weather");
                    const data = await response.json();
                    weatherNow = {
                        temp: Math.round(data.current.temperature_2m),
                        code: data.current.weather_code,
                        max: Math.round(data.daily.temperature_2m_max[0]),
                        min: Math.round(data.daily.temperature_2m_min[0]),
                    };
                } catch (_) {
                    weatherNow = null;
                }
                renderConditions();
            }

            function renderConditions() {
                const year = viewedDate.getFullYear(), month = viewedDate.getMonth(), today = new Date();
                const last = new Date(year, month + 1, 0);
                const selectedDay = Math.min(today.getDate(), last.getDate());
                const season = seasonFor(month, selectedDay);
                const selectedMoon = moonInfo(new Date(year, month, selectedDay));
                const en = isEn();
                const weatherChip = weatherNow
                    ? (() => {
                        const w = describeWeather(weatherNow.code);
                        return `<div class="condition-chip">
                            <span class="condition-icon" aria-hidden="true">${w.emoji}</span>
                            <span><strong>${weatherNow.temp}°C ${en ? "now" : "agora"}</strong><small>${
                            w.label
                        } · ${en ? "max" : "máx"} ${weatherNow.max}° ${en ? "min" : "mín"} ${weatherNow.min}°</small></span>
                        </div>`;
                    })()
                    : `<div class="condition-chip condition-chip-loading">
                        <span class="condition-icon" aria-hidden="true">🌡️</span>
                        <span><strong>${en ? "Weather now" : "Tempo agora"}</strong><small>${en ? "loading…" : "a carregar…"}</small></span>
                    </div>`;
                document.getElementById("calendar-season").textContent = `${season.emoji} ${season.name}`;
                document.getElementById("calendar-conditions").innerHTML = `${weatherChip}<div class="condition-chip">
                        <span class="condition-icon" aria-hidden="true">${selectedMoon.emoji}</span>
                        <span><strong>${selectedMoon.name}</strong><small>${en ? "moon phase today" : "fase da lua hoje"}</small></span>
                    </div>`;
            }
            function renderCalendar() {
                const year = viewedDate.getFullYear(),
                    month = viewedDate.getMonth(),
                    today = new Date();
                document.getElementById("calendar-title").textContent = `${isEn() ? monthsEn[month] : months[month]} ${year}`;
                const painelMes = document.querySelector(".calendar-panel");
                if (painelMes) painelMes.dataset.mes = String(month);
                document.getElementById("selected-month-label").textContent = isEn() ? monthsEn[month] : months[month];
                const first = new Date(year, month, 1),
                    last = new Date(year, month + 1, 0),
                    start = (first.getDay() + 6) % 7;
                const cells = [];
                // Vista compacta: a semana atual, a anterior e a seguinte (noutros meses, as semanas do meio); «Ver o mês completo» mostra todas.
                const semanas = Math.ceil((start + last.getDate()) / 7);
                const hojeNoMes = today.getFullYear() === year && today.getMonth() === month;
                const centro = hojeNoMes ? Math.floor((start + today.getDate() - 1) / 7) : Math.floor((start + 14) / 7);
                const ini = Math.max(0, Math.min(centro - 1, semanas - 3));
                for (let i = 0; i < 42; i++) {
                    const semana = Math.floor(i / 7),
                        fora = semana >= semanas ? "sobra" : semana < ini || semana > ini + 2 ? "fora" : "";
                    const day = i - start + 1,
                        date = new Date(year, month, day),
                        outside = date.getMonth() !== month,
                        isToday = date.toDateString() === today.toDateString(),
                        moon = moonInfo(date);
                    const marker = ["new", "full", "quarter"].includes(moon.cls)
                        ? `<span class="moon-dot ${moon.cls}" title="${escapeHtml(moon.name)}"></span>`
                        : "";
                    cells.push(
                        `<div class="calendar-day ${outside ? "outside" : ""} ${
                            isToday ? "today" : ""
                        } ${fora}">${date.getDate()}${marker}</div>`,
                    );
                }
                const dias = document.getElementById("calendar-days");
                dias.innerHTML = cells.join("");
                let alternar = document.getElementById("toggle-month");
                if (!alternar) {
                    alternar = document.createElement("button");
                    alternar.type = "button";
                    alternar.id = "toggle-month";
                    alternar.className = "calendar-toggle";
                    alternar.onclick = () => { dias.classList.toggle("mes"); renderCalendar(); };
                    dias.after(alternar);
                }
                const completo = dias.classList.contains("mes");
                alternar.textContent = isEn() ? (completo ? "Show fewer weeks" : "Show the whole month") : (completo ? "Ver menos semanas" : "Ver o mês completo");
                alternar.setAttribute("aria-expanded", String(completo));
                renderConditions();
                document.getElementById("calendar-suggestion").innerHTML = nesteMesHtml(month);
                renderActions();
                renderWeekPlan();
                renderPractices();
                renderPests();
            }

            const periodMatches = (text, month) => window.BioCulturaSeasonal.periodMatches(text, month);
            const localPh = () => parseFloat(infoGlobal?.biomas?.ph_solo);
            const cropsFor = (field, month) => window.BioCulturaSeasonal.cropsFor(horticolasDB, field, month, localPh());
            function cropMarkup(entries, field) {
                return entries.length
                    ? entries.map(([id, item]) =>
                        `<a class="crop-link" href="/calendario/horticola-detalhe.html?id=${
                            encodeURIComponent(id)
                        }"><img src="${
                            escapeHtml(item.imagem && item.imagem !== "-" ? item.imagem : "/images/cultura-placeholder.svg")
                        }" alt="" loading="lazy" onerror="this.onerror=null;this.src='/images/cultura-placeholder.svg'"><span><strong>${
                            escapeHtml(item.nome)
                        }</strong><span>${
                            escapeHtml(item[field] || item.categoria || "")
                        }</span></span></a>`
                    ).join("")
                    : '<div class="empty">Não existem entradas suficientemente claras para este mês. Consulta as condições locais antes de decidir.</div>';
            }

            function renderActions() {
                const month = viewedDate.getMonth(),
                    groups = [["Semear", "sementeira", "Sementeiras cuja janela inclui este mês."], [
                        "Plantar ou transplantar",
                        "plantacao_ou_transplante",
                        "Instalações indicadas para o período selecionado.",
                    ], ["Colher", "colheita", "Culturas com colheita provável neste mês."]];
                document.getElementById("action-intro").textContent = isEn()
                    ? `Suggestions for ${monthsEn[month]}, cross-checked with local pH whenever the catalogue has a comparable range.`
                    : `Sugestões para ${months[month]}, cruzadas com o pH local sempre que o catálogo contém um intervalo comparável.`;
                document.getElementById("action-grid").innerHTML = groups.map(([title, field, note]) =>
                    `<article class="action-card"><div class="action-card-head"><div><span class="action-label">${
                        escapeHtml(isEn() ? monthsEn[month] : months[month])
                    }</span><h3>${title}</h3></div><p>${note}</p></div><div class="crop-list">${
                        cropMarkup(cropsFor(field, month), field)
                    }</div></article>`
                ).join("");
                renderCampoMes(month);
                const sowing = new Map(cropsFor("sementeira", month).map(([id, item]) => [normalize(item.nome || id), item.nome || id]));
                const harvesting = new Set(cropsFor("colheita", month).map(([id, item]) => normalize(item.nome || id)));
                const overlap = [...sowing].filter(([key]) => harvesting.has(key)).map(([, name]) => name);
                const note = document.getElementById("cycle-note");
                if (overlap.length) {
                    const en = isEn();
                    note.innerHTML = en
                        ? `<strong>Why does the same crop appear in different phases?</strong> ${
                            escapeHtml(overlap.slice(0, 4).join(", "))
                        } ${overlap.length > 4 ? "and others" : ""} can be sown and harvested this month. Generally, one already-developed generation is harvested while another is started, or staggered varieties and dates are used. Always confirm the variety, soil temperature and microclimate.`
                        : `<strong>Porque aparece a mesma cultura em fases diferentes?</strong> ${
                            escapeHtml(overlap.slice(0, 4).join(", "))
                        } ${overlap.length > 4 ? "e outras" : ""} podem ser semeadas e colhidas neste mês. Em geral, colhe-se uma geração já desenvolvida enquanto se inicia outra, ou usam-se variedades e datas escalonadas. Confirma sempre a variedade, a temperatura do solo e o microclima.`;
                    note.classList.add("visible");
                } else {
                    note.textContent = "";
                    note.classList.remove("visible");
                }
            }

            /* «Neste mês», no painel do calendário: o que semear, plantar e colher (três culturas de cada) e os trabalhos de campo
               do mês, cada um com o seu desenho (os mesmos da lista «Agora no terreno»). */
            function nesteMesHtml(month) {
                const en = isEn();
                /* Uma cor de contexto por tipo de trabalho (definida em calendario-calendario-sobrio.css): sementes âmbar, plantas verde, colheita terracota, árvores verde-azulado, terra argila. */
                const TOM = { packet: "amber", stages: "green", basket: "terra", prune: "teal", graft: "teal", weed: "green", tools: "clay" };
                const ROTULO = {
                    prune: en ? "Pruning" : "Poda", graft: en ? "Grafting" : "Enxertia", weed: en ? "Weeds" : "Infestantes",
                    tools: en ? "Soil" : "Solo", basket: en ? "Field" : "Campo",
                };
                const culturas = (campo) => cropsFor(campo, month).slice(0, 3).map(([id, item]) =>
                    `<a href="/calendario/horticola-detalhe.html?id=${encodeURIComponent(id)}">${escapeHtml(item.nome)}</a>`
                ).join("");
                const grupos = [["packet", en ? "Sow" : "Semear", "sementeira"], ["stages", en ? "Plant" : "Plantar", "plantacao_ou_transplante"], ["basket", en ? "Harvest" : "Colher", "colheita"]];
                const horta = grupos.map(([chave, nome, campo]) => {
                    const itens = culturas(campo);
                    return itens ? `<li class="nm-linha" data-tom="${TOM[chave] || "teal"}"><span class="nm-verbo">${nome}</span><span class="nm-itens">${itens}</span></li>` : "";
                }).join("");
                const campo = window.BioCulturaSeasonal.fieldTasks(campoDB, month).slice(0, 3).map((task) => {
                    const href = campoHref(task), titulo = escapeHtml(en ? task.titulo_en : task.titulo);
                    const chave = CAMPO_ICON[task.id] || "tools";
                    return `<li class="nm-linha nm-campo" data-tom="${TOM[chave] || "teal"}"><span class="nm-verbo">${ROTULO[chave] || ROTULO.tools}</span><span class="nm-itens">${href ? `<a href="${escapeHtml(href)}">${titulo}</a>` : titulo}</span></li>`;
                }).join("");
                if (!horta && !campo) return `<strong>${seasonFor(month).name}:</strong> ${seasonFor(month).note}`;
                return `<p class="nm-titulo">${en ? "This month" : "Neste mês"}</p><ul class="nm-lista">${horta}${campo}</ul>`;
            }

            /* Poda, enxertia, azeitona, vindima e terra: o que cabe neste mês (data/trabalhos-campo.json). */
            function renderCampoMes(month) {
                const tasks = window.BioCulturaSeasonal.fieldTasks(campoDB, month),
                    box = document.getElementById("campo-mes");
                if (!box) return;
                box.hidden = !tasks.length;
                document.getElementById("campo-mes-titulo").textContent = isEn()
                    ? `Trees, vineyard and soil in ${monthsEn[month]}`
                    : `Árvores, vinha e terra em ${months[month]}`;
                document.getElementById("campo-mes-lista").innerHTML = tasks.map((task) => {
                    const key = CAMPO_ICON[task.id] || "tools", tone = WEEK_TONES[WEEK_TONE_OF[key]], href = campoHref(task);
                    const title = escapeHtml(isEn() ? task.titulo_en : task.titulo);
                    return `<article class="campo-item" style="--tom:${tone.color};--tom-suave:${tone.bg}"><span class="campo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${WEEK_ICONS[key]}</svg></span><div><h4>${
                        href ? `<a href="${escapeHtml(href)}">${title}</a>` : title
                    }</h4><p>${escapeHtml(isEn() ? task.curto_en : task.curto)}</p></div></article>`;
                }).join("");
            }

            function catalogKind(item) {
                const value = normalize(item.categoria || "");
                if (value.includes("aromatica")) return "aromaticas";
                if (/fruteira|citrino|pequeno fruto|casca rija|trepadeira frutifera/.test(value)) return "fruteiras";
                return "horticolas";
            }

            function renderCatalog(reset = false) {
                if (reset) catalogLimit = 12;
                const query = normalize(document.getElementById("catalog-search")?.value),
                    filter = document.getElementById("catalog-filter")?.value || "all";
                const entries = Object.entries(horticolasDB).filter(([id, item]) => {
                    const haystack = normalize(`${id} ${item.nome || ""} ${item.nome_cientifico || ""} ${item.categoria || ""}`);
                    const kind = catalogKind(item);
                    const filterMatch = filter === "all" || filter === kind || filter === "perenes" && normalize(item.ciclo).includes("perene");
                    return filterMatch && (!query || haystack.includes(query));
                }).sort((a, b) => {
                    const label = (entry) => String(isEn() && window.BioCultureDisplayTranslate
                        ? window.BioCultureDisplayTranslate(entry[1].nome || entry[0])
                        : entry[1].nome || entry[0]);
                    return label(a).localeCompare(label(b), isEn() ? "en" : "pt");
                });
                document.getElementById("catalog-summary").textContent = isEn()
                    ? `${format(entries.length)} crops found · ${format(Object.keys(horticolasDB).length)} complete records in the catalogue`
                    : `${format(entries.length)} culturas encontradas · ${format(Object.keys(horticolasDB).length)} fichas completas no catálogo`;
                document.getElementById("catalog-grid").innerHTML = entries.slice(0, catalogLimit).map(([id, item]) =>
                    `<a class="catalog-card" href="/calendario/horticola-detalhe.html?id=${encodeURIComponent(id)}"><img src="${
                        escapeHtml(item.imagem && item.imagem !== "-" ? item.imagem : "/images/cultura-placeholder.svg")
                    }" alt="${escapeHtml(item.nome || "Cultura")}" loading="lazy" onerror="this.onerror=null;this.src='/images/cultura-placeholder.svg'"><div class="catalog-card-body"><small>${
                        escapeHtml(item.categoria || catalogKind(item))
                    }</small><h3>${escapeHtml(item.nome || id)}</h3><p>${
                        escapeHtml(item.nome_cientifico || item.ciclo || "Consultar ficha de cultivo")
                    }</p></div></a>`
                ).join("") || '<div class="empty">Não foram encontradas culturas com estes critérios.</div>';
                const more = document.getElementById("catalog-more");
                more.hidden = entries.length <= catalogLimit;
                more.onclick = () => { catalogLimit += 12; renderCatalog(); };
            }

            function renderWeekPlan() {
                const month = viewedDate.getMonth(), season = seasonFor(month).key;
                const seasonal = {
                    inverno: [
                        ["Observar o solo", "Evita trabalhar solo saturado e protege zonas nuas."],
                        [
                            "Planear rotações",
                            "Revê famílias, necessidades e registos da campanha anterior.",
                        ],
                        [
                            "Criar habitat",
                            "Instala sebes ou abrigos sem perturbar refúgios existentes.",
                        ],
                        [
                            "Rever ferramentas",
                            "Limpa e repara ferramentas antes da época de crescimento.",
                        ],
                    ],
                    primavera: [
                        ["Semear por etapas", "Evita concentrar toda a produção numa única data."],
                        [
                            "Proteger plantas jovens",
                            "Usa barreiras físicas apenas quando existe risco identificado.",
                        ],
                        ["Acolher auxiliares", "Mantém flores e água rasa com saída segura."],
                        ["Verificar rega", "Testa linhas e emissores antes do calor."],
                    ],
                    verao: [
                        [
                            "Verificar humidade",
                            "Observa a zona radicular antes de regar profundamente.",
                        ],
                        ["Cobrir o solo", "Repõe cobertura sem a encostar aos caules."],
                        ["Colher regularmente", "Retira frutos maduros e observa sinais de doença."],
                        ["Criar sombra seletiva", "Protege culturas sensíveis sem impedir ventilação."],
                    ],
                    outono: [
                        [
                            "Guardar sementes",
                            "Escolhe plantas saudáveis e deixa maturar completamente.",
                        ],
                        ["Semear coberturas", "Mantém raízes vivas entre culturas."],
                        [
                            "Compostar materiais",
                            "Equilibra materiais secos e verdes sem enterrar resíduos.",
                        ],
                        ["Preparar infiltração", "Abranda a escorrência antes da época mais chuvosa."],
                    ],
                };
                /* Podar, enxertar, vindimar… quando for a altura, ocupam os dois últimos cartões (enxertar primeiro). */
                const campo = window.BioCulturaSeasonal.fieldTasks(campoDB, month)
                    .sort((a, b) => (b.tecnica === "enxertia") - (a.tecnica === "enxertia")).slice(0, 2);
                const cards = seasonal[season].slice(0, 4 - campo.length).map(([title, text]) => ({ title, text, key: weekKey(title) }))
                    .concat(campo.map((task) => ({
                        title: escapeHtml(isEn() ? task.titulo_en : task.titulo),
                        text: escapeHtml(isEn() ? task.curto_en : task.curto),
                        key: CAMPO_ICON[task.id] || "tools",
                        href: campoHref(task),
                    })));
                document.getElementById("week-plan").classList.add("com-foto");
                document.getElementById("week-plan").innerHTML = `<div class="week-foto" data-foto-slot="semana-${season}"></div>` + cards.map((
                    { title: rawTitle, text, key, href },
                    index,
                ) => {
                    const title = href ? `<a href="${escapeHtml(href)}">${rawTitle}</a>` : rawTitle;
                    const palette = WEEK_TONES[WEEK_TONE_OF[key]] || WEEK_PALETTE[index % WEEK_PALETTE.length];
                    return `<article class="week-task" style="--tom:${palette.color};--tom-suave:${palette.bg}"><span class="week-icon" style="color:${
                        palette.color
                    };background:${
                        palette.bg
                    }"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${
                        WEEK_ICONS[key]
                    }</svg></span><span class="task-number">0${
                        index + 1
                    }</span><h3>${title}</h3><p>${text}</p></article>`;
                }).join("");
            }

            const practiceIdsFor = (month) => window.BioCulturaSeasonal.practiceIds(month, campoDB);
            function renderPractices() {
                const selected = practiceIdsFor(viewedDate.getMonth()).map((id) =>
                    dicasDB.find((item) => item.id === id)
                ).filter(Boolean);
                document.getElementById("practice-grid").innerHTML = selected.map((item) => {
                    const slug = PRACTICE_SLUG[item.categoria];
                    const color = PRACTICE_COLORS[item.categoria] || PRACTICE_COLOR_OF[slug] || "#4c7a34";
                    const foto = Object.values(dicasFotos).find((f) => f.ficheiro === `dicas/${slug}.webp`);
                    const L = isEn() ? "en" : "pt";
                    const image = item.imagens?.length
                        ? window.BioCulturaGaleria.html(item, L)
                        : foto
                        ? `<div class="practice-media" data-no-signature><img src="/images/${escapeHtml(foto.ficheiro)}" alt="${escapeHtml(foto.alt[L])}" width="1000" height="667" loading="lazy"><p class="practice-credito">${escapeHtml(foto.legenda[L])} <span>${isEn() ? "Photo" : "Foto"}: ${escapeHtml(foto.autor)} · ${foto.licenca_url ? `<a href="${escapeHtml(foto.licenca_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(isEn() && foto.licenca_en ? foto.licenca_en : foto.licenca)}</a>` : escapeHtml(isEn() && foto.licenca_en ? foto.licenca_en : foto.licenca)} · <a href="${escapeHtml(foto.pagina)}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a></span></p></div>`
                        : item.imagem?.src
                        ? `<div class="practice-media"><img src="/${escapeHtml(item.imagem.src)}" alt="${
                            escapeHtml(item.imagem.alt || item.titulo)
                        }" loading="lazy"></div>`
                        : "";
                    return `<article class="practice-card" style="--practice-color:${color}">${image}<div class="practice-body"><span class="practice-meta">${
                        escapeHtml(item.categoria)
                    } · ${escapeHtml(item.nivel)}</span><h3>${
                        escapeHtml(item.titulo)
                    }</h3><p>${
                        escapeHtml(item.resumo)
                    }</p>${
                        item.fontes?.length && item.quando
                            ? `<p class="practice-quando"><b>${isEn() ? "When" : "Quando"}</b> ${escapeHtml(item.quando)}</p>`
                            : ""
                    }<p class="practice-steps-label">Passos essenciais</p><ol class="practice-steps">${
                        (item.passos || []).map((step) => `<li>${escapeHtml(step)}</li>`).join("")
                    }</ol>${
                        item.fontes?.length
                            ? `<p class="practice-fontes">${isEn() ? "Sources" : "Fontes"}: ${
                                item.fontes.map((s) => `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener">${escapeHtml(s.nome)}</a>`).join(" · ")
                            }</p>`
                            : ""
                    }</div></article>`;
                }).join("");
                balancePractices();
                setTimeout(balancePractices, 400);
            }

            /* Técnicas em destaque: duas colunas equilibradas. As colunas CSS deixavam uma delas até ~900 px mais curta em alguns meses
               (e de forma diferente em PT e EN, porque os textos têm alturas diferentes); aqui os cartões são repartidos pelas duas
               colunas de modo a que acabem à mesma altura, mantendo a ordem de leitura dentro de cada coluna. */
            function balancePractices() {
                const grid = document.getElementById("practice-grid");
                if (!grid) return;
                const cards = [...grid.querySelectorAll(".practice-card")];
                // a ordem original (a da relevância no mês) guarda-se no cartão, para a poder repor quando as colunas se desfazem
                if (cards.every((c) => c.dataset.ordem !== undefined)) cards.sort((a, b) => a.dataset.ordem - b.dataset.ordem);
                else cards.forEach((c, i) => { c.dataset.ordem = String(i); });
                const wide = window.matchMedia("(min-width: 760px)").matches;
                if (!cards.length || !wide || cards.length < 2) {
                    grid.querySelectorAll(".tec-fig--foto img").forEach((im) => { im.style.aspectRatio = ""; });
                    if (grid.querySelector(".practice-col")) { cards.forEach((c) => grid.appendChild(c)); grid.querySelectorAll(".practice-col").forEach((c) => c.remove()); }
                    return;
                }
                let cols = [...grid.children].filter((c) => c.classList.contains("practice-col"));
                if (cols.length !== 2) {
                    cols = [document.createElement("div"), document.createElement("div")];
                    cols.forEach((c) => { c.className = "practice-col"; });
                    cards.forEach((c, i) => cols[i % 2].appendChild(c));
                    grid.append(...cols);
                }
                grid.querySelectorAll(".tec-fig--foto img").forEach((im) => { im.style.aspectRatio = ""; });
                const alturas = cards.map((c) => c.offsetHeight + (parseFloat(getComputedStyle(c).marginBottom) || 0));
                const n = cards.length, total = alturas.reduce((a, b) => a + b, 0);
                let melhor = 0, melhorDif = Infinity;
                for (let mask = 0; mask < (1 << Math.min(n, 12)); mask++) {
                    let a = 0;
                    for (let i = 0; i < n; i++) if (mask & (1 << i)) a += alturas[i];
                    const dif = Math.abs(total - 2 * a);
                    if (dif < melhorDif - 1) { melhor = mask; melhorDif = dif; }
                }
                // o primeiro cartão fica sempre na coluna da esquerda
                if (melhor & 1) melhor = (~melhor) & ((1 << n) - 1);
                const esquerda = cards.filter((_, i) => !(melhor & (1 << i))), direita = cards.filter((_, i) => melhor & (1 << i));
                const atual = cols.map((c) => [...c.children].map((k) => cards.indexOf(k)).join());
                if (atual[0] !== esquerda.map((c) => cards.indexOf(c)).join() || atual[1] !== direita.map((c) => cards.indexOf(c)).join()) {
                    esquerda.forEach((c) => cols[0].appendChild(c));
                    direita.forEach((c) => cols[1].appendChild(c));
                }
                // o que a partilha não resolve (cartões muito altos): as fotografias da coluna mais curta ganham um pouco de altura
                // e as da mais comprida perdem um pouco, até 140 px e 70 px por fotografia, para as colunas acabarem juntas.
                const dif = cols[0].offsetHeight - cols[1].offsetHeight;
                if (Math.abs(dif) > 60) {
                    const [curta, longa] = dif > 0 ? [cols[1], cols[0]] : [cols[0], cols[1]];
                    const fotos = (col) => [...col.querySelectorAll(".tec-fig--foto img")];
                    const falta = Math.abs(dif) / 2;
                    const mexer = (imgs, sinal, maximo) => {
                        if (!imgs.length) return;
                        const por = Math.min(maximo, falta / imgs.length);
                        imgs.forEach((im) => { const r = im.getBoundingClientRect(); if (r.width > 0) im.style.aspectRatio = `${r.width} / ${Math.max(60, r.height + sinal * por)}`; });
                    };
                    mexer(fotos(curta), 1, 140);
                    mexer(fotos(longa), -1, 70);
                }
            }
            let balancearTimer = 0;
            const balancearDepois = (ms = 120) => { clearTimeout(balancearTimer); balancearTimer = setTimeout(balancePractices, ms); };
            window.addEventListener("resize", () => balancearDepois(150));
            window.addEventListener("load", () => balancearDepois(300));
            if ("ResizeObserver" in window) new ResizeObserver(() => balancearDepois(200)).observe(document.getElementById("practice-grid"));

            const seasonalPests = (month) => window.BioCulturaSeasonal.seasonalPests(pragasDB, month);
            // Etiqueta do cartão: o que é (praga, flora ou fauna invasora) e, a seguir, o subtipo.
            function tagHTML(base, sub) {
                return sub && sub !== base ? `<span>${escapeHtml(base)}</span> · <span>${escapeHtml(sub)}</span>` : escapeHtml(base);
            }
            // Nome científico por baixo do título, só quando acrescenta alguma coisa.
            function sciLineHTML(item) {
                const sci = (item.nome_cientifico || "").trim();
                return sci && sci !== item.nome_comum ? `<p>${escapeHtml(sci)}</p>` : "";
            }
            function pestCardHTML(item) {
                return `<a class="catalog-card" href="/ecossistemas/especie-detalhe.html?id=${
                    encodeURIComponent(item.id)
                }"><img src="${
                    escapeHtml(item.imagem || "/images/pragas-placeholder.svg")
                }" alt="${
                    escapeHtml(item.nome_comum)
                }" loading="lazy" onerror="this.onerror=null;this.src='/images/pragas-placeholder.svg'"><div class="catalog-card-body"><small>${
                    item.nivel === "grupo" ? tagHTML("Grupo", item.tipo) : /^(Praga|Doença|Doenças|Organismo|Pest|Disease|Soil-borne|Nursery|Palm|Forestry|Quarantine|Regulated)/.test(item.tipo || "") ? escapeHtml(item.tipo) : tagHTML("Praga", item.tipo)
                }</small><h3>${
                    escapeHtml(item.nome_comum)
                }</h3>${
                    sciLineHTML(item)
                }</div></a>`;
            }

            function floraCardHTML(item) {
                return `<a class="catalog-card" href="/ecossistemas/especie-detalhe.html?id=${
                    encodeURIComponent(item.id)
                }"><img src="${
                    escapeHtml(item.imagem || "/images/pragas-placeholder.svg")
                }" alt="${
                    escapeHtml(item.nome_comum)
                }" loading="lazy" onerror="this.onerror=null;this.src='/images/pragas-placeholder.svg'"><div class="catalog-card-body"><small>${
                    tagHTML("Flora invasora", item.forma_de_vida)
                }</small><h3>${
                    escapeHtml(item.nome_comum)
                }</h3>${
                    sciLineHTML(item)
                }</div></a>`;
            }

            function faunaCardHTML(item) {
                return `<a class="catalog-card" href="/ecossistemas/especie-detalhe.html?id=${
                    encodeURIComponent(item.id)
                }"><img src="${
                    escapeHtml(item.imagem || "/images/pragas-placeholder.svg")
                }" alt="${
                    escapeHtml(item.nome_comum)
                }" loading="lazy" onerror="this.onerror=null;this.src='/images/pragas-placeholder.svg'"><div class="catalog-card-body"><small>${
                    tagHTML("Fauna invasora", item.grupo_taxonomico)
                }</small><h3>${
                    escapeHtml(item.nome_comum)
                }</h3>${
                    sciLineHTML(item)
                }</div></a>`;
            }

            function nameChipHTML(item) {
                const hasImage = item.imagem && item.imagem !== "-";
                return `<a class="name-chip${hasImage ? "" : " no-image"}" href="/ecossistemas/especie-detalhe.html?id=${
                    encodeURIComponent(item.id)
                }">${
                    hasImage
                        ? `<img src="${escapeHtml(item.imagem)}" alt="" loading="lazy" onerror="this.remove();this.closest('a').classList.add('no-image')">`
                        : ""
                }<span>${escapeHtml(item.nome_comum)}</span></a>`;
            }

            function chooseLocationPrompt(kind) {
                const message = isEn()
                    ? `Choose a location at the bottom of the side menu to see the ${kind} recorded for your region.`
                    : `Escolhe uma localização na base do menu lateral para ver ${kind === "pests" ? "as pragas sazonais" : "a flora invasora"} registada${kind === "pests" ? "s" : ""} para a tua região.`;
                return `<div class="empty">${message} <button type="button" class="link-button" onclick="window.bioFocarLocalizacao && window.bioFocarLocalizacao()">${
                    isEn() ? "Choose location →" : "Escolher localização →"
                }</button></div>`;
            }

            /* Vigilância local: os quatro casos mais ligados à época em cartões (foto, o que procurar, época, aliados) e as restantes
               espécies em etiquetas. Os textos das fichas só existem em português: em inglês ficam as fotos, os nomes e a ligação à ficha. */
            const VIG_TONES = [
                [/sugador|tripes|acaro|cochonilha|afide/, "#4c7a34"],
                [/lagarta|besouro|traca|roscas|escaravelho|gorgulho/, "#a8730d"],
                [/mosca|mineir/, "#a66f50"],
                [/doenca|fungo|oomiceta|bacteri|virus|mildio|oidio/, "#2f6f9e"],
            ];
            const vigTone = (tipo) => (VIG_TONES.find(([re]) => re.test(window.BioCulturaSeasonal.normalize(tipo))) || [, "#3f7373"])[1];
            function vigCorte(texto, max = 150) {
                const t = String(texto || "").trim();
                if (t.length <= max) return t;
                const corte = t.slice(0, max).replace(/[\s,;:.\-–]+\S*$/, "");
                return `${corte}…`;
            }
            function vigRelevancia(item, month) {
                const t = window.BioCulturaSeasonal.normalize(`${item.sazonalidade_portugal || ""} ${item.quando || ""}`);
                const estacao = window.BioCulturaSeasonal.seasonKey(month);
                if (/todo o ano|sempre/.test(t)) return 1;
                return t.includes(estacao) || window.BioCulturaSeasonal.periodMatches(t, month) ? 3 : 2;
            }
            function vigFoto(item) {
                const f = item.foto || {};
                const L = isEn();
                const partes = [f.autor ? `${L ? "Photo" : "Foto"}: ${escapeHtml(f.autor)}` : "", f.licenca ? (f.licenca_url ? `<a href="${escapeHtml(f.licenca_url)}" target="_blank" rel="noopener">${escapeHtml(f.licenca)}</a>` : escapeHtml(f.licenca)) : "", f.pagina ? `<a href="${escapeHtml(f.pagina)}" target="_blank" rel="noopener">${escapeHtml(f.origem || "origem")}</a>` : ""].filter(Boolean);
                const grupo = item.nivel === "grupo" ? (L ? "Image of a representative of the group. " : "Imagem de um representante do grupo. ") : "";
                return `<figure class="vig-foto" data-no-signature><img src="${escapeHtml(item.imagem)}" alt="${escapeHtml(item.nome_comum)}" loading="lazy" onerror="this.onerror=null;this.src='/images/pragas-placeholder.svg'"><figcaption>${grupo}${partes.join(" · ")}</figcaption></figure>`;
            }
            function vigLinha(rotulo, texto) {
                return texto ? `<p class="vig-linha"><b>${rotulo}</b><span>${escapeHtml(texto)}</span></p>` : "";
            }
            function vigCartao(item, tipo) {
                const L = isEn();
                const href = `/ecossistemas/especie-detalhe.html?id=${encodeURIComponent(item.id)}`;
                const sci = (item.nome_cientifico || "").trim();
                const etiqueta = tipo === "flora" ? [L ? "Invasive flora" : "Flora invasora", item.forma_de_vida].filter(Boolean).join(" · ") : (item.tipo || (L ? "Pest" : "Praga"));
                const tom = tipo === "flora" ? "#8a5a2b" : vigTone(item.tipo);
                const linhas = L ? "" : tipo === "flora"
                    ? vigLinha("Impacto", vigCorte(item.impacto)) + vigLinha("O que fazer", vigCorte(item.combate))
                    : vigLinha("O que procurar", vigCorte(item.sintomas)) + vigLinha("Época", vigCorte(item.sazonalidade_portugal, 110)) + vigLinha("Quem ajuda", (Array.isArray(item.aliados_naturais) ? item.aliados_naturais : []).slice(0, 4).join(", "));
                const alerta = !L && tipo === "flora" && item.alerta_plantacao ? `<span class="vig-alerta">${escapeHtml(item.alerta_plantacao)}</span>` : "";
                return `<article class="vig-cartao" style="--tom:${tom}">${vigFoto(item)}<small>${escapeHtml(etiqueta)}${alerta}</small><h3>${escapeHtml(item.nome_comum)}</h3>${sci && sci !== item.nome_comum ? `<p class="vig-sci">${escapeHtml(sci)}</p>` : ""}${linhas}<a class="vig-link" href="${href}">${L ? "See the record →" : "Ver a ficha →"}</a></article>`;
            }
            function vigBloco(lista, tipo, rotuloResto) {
                const month = viewedDate.getMonth();
                const comFoto = lista.filter((x) => x.imagem && x.imagem !== "-");
                const destaque = (tipo === "pragas" ? comFoto.map((x, i) => ({ x, i, r: vigRelevancia(x, month) })).sort((a, b) => b.r - a.r || a.i - b.i).map((e) => e.x) : comFoto).slice(0, 4);
                const resto = lista.filter((x) => !destaque.includes(x));
                return `<div class="vig-grid" data-n="${destaque.length}">${destaque.map((x) => vigCartao(x, tipo === "pragas" ? "praga" : "flora")).join("")}</div>${resto.length ? `<p class="vig-rotulo">${rotuloResto}</p><div class="name-list">${resto.map(nameChipHTML).join("")}</div>` : ""}`;
            }

            function renderPests() {
                if (!infoGlobal) {
                    document.getElementById("pest-grid").innerHTML = chooseLocationPrompt("pests");
                    return;
                }
                const all = seasonalPests(viewedDate.getMonth());
                if (!all.length) {
                    // Sem pragas assinaladas para o mês: o inventário completo está no catálogo pesquisável, mais abaixo.
                    document.getElementById("pest-grid").innerHTML = `<p class="vig-nota">${
                        isEn()
                            ? "No pests specifically flagged for this month."
                            : "Sem pragas assinaladas especificamente para este mês."
                    } <a href="#pragas-catalogo">${isEn() ? "See the full catalogue →" : "Ver o catálogo completo →"}</a></p>`;
                    return;
                }
                document.getElementById("pest-grid").innerHTML = vigBloco(all, "pragas", isEn() ? "Also in season" : "Também nesta época");
            }

            function renderFlora() {
                if (!infoGlobal) {
                    document.getElementById("flora-grid").innerHTML = chooseLocationPrompt("flora");
                    return;
                }
                const names = infoGlobal?.biomas?.flora_invasora || [];
                const local = names.map((name) => {
                    const n = normalize(name);
                    return floraDB.find((item) =>
                        n.includes(normalize(item.nome_comum)) ||
                        n.includes(normalize(item.nome_cientifico)) ||
                        normalize(item.nome_comum).includes(n.split(" (")[0])
                    );
                }).filter(Boolean);
                const unique = [...new Map(local.map((item) => [item.id, item])).values()];
                if (!unique.length) {
                    // Sem correspondência regional confirmada: nota discreta e ligação ao catálogo (111 fichas), em vez de uma caixa vazia.
                    document.getElementById("flora-grid").innerHTML = `<p class="vig-nota">${
                        isEn()
                            ? "The regional profile has no confirmed invasive species in the local inventory yet; this may reflect a lack of records rather than a real absence."
                            : "O perfil regional ainda não tem espécies invasoras confirmadas no inventário local. Pode ser falta de registo, não ausência real."
                    } <a href="#pragas-catalogo">${isEn() ? "See the full catalogue →" : "Ver o catálogo completo →"}</a></p>`;
                    return;
                }
                document.getElementById("flora-grid").innerHTML = vigBloco(unique, "flora", isEn() ? "Also recorded in the region" : "Também registadas na região");
            }

            function pestCatalogGroupMatch(item, group) {
                if (group === "all") return true;
                if (group === "flora-invasora" || group === "fauna-invasora") return false;
                return (item.grupos || []).includes(group);
            }

            function renderPestCatalog(reset = false) {
                if (reset) pestCatalogLimit = 12;
                const query = normalize(document.getElementById("pest-catalog-search")?.value),
                    filter = document.getElementById("pest-catalog-filter")?.value || "all";
                const pests = filter === "flora-invasora" || filter === "fauna-invasora" ? [] : pragasDB
                    .filter((item) => pestCatalogGroupMatch(item, filter))
                    .filter((item) => !query || normalize(`${item.nome_comum} ${item.nome_cientifico} ${(item.plantas_afetadas || []).join(" ")}`).includes(query))
                    .map((item) => ({ item, kind: "praga" }));
                const flora = filter !== "all" && filter !== "flora-invasora" ? [] : floraDB
                    .filter((item) => !query || normalize(`${item.nome_comum} ${item.nome_cientifico} ${item.habitat || ""}`).includes(query))
                    .map((item) => ({ item, kind: "flora" }));
                const fauna = filter !== "all" && filter !== "fauna-invasora" ? [] : faunaDB
                    .filter((item) => !query || normalize(`${item.nome_comum} ${item.nome_cientifico} ${item.habitat || ""}`).includes(query))
                    .map((item) => ({ item, kind: "fauna" }));
                const entries = [...pests, ...flora, ...fauna].sort((a, b) =>
                    String(a.item.nome_comum).localeCompare(String(b.item.nome_comum), "pt")
                );
                document.getElementById("pest-catalog-summary").textContent = isEn()
                    ? `${format(entries.length)} records found · ${format(pragasDB.length + floraDB.length + faunaDB.length)} in the full inventory`
                    : `${format(entries.length)} fichas encontradas · ${format(pragasDB.length + floraDB.length + faunaDB.length)} no inventário completo`;
                document.getElementById("pest-catalog-grid").innerHTML = entries.slice(0, pestCatalogLimit).map(({ item, kind }) =>
                    kind === "praga" ? pestCardHTML(item) : kind === "flora" ? floraCardHTML(item) : faunaCardHTML(item)
                ).join("") || '<div class="empty">Nenhum registo encontrado com estes critérios.</div>';
                const more = document.getElementById("pest-catalog-more");
                more.hidden = entries.length <= pestCatalogLimit;
                more.onclick = () => { pestCatalogLimit += 12; renderPestCatalog(); };
            }

            function renderLocalProfile() {
                const bio = infoGlobal?.biomas || {};
                document.getElementById("reg-name").textContent = infoGlobal
                    ? `${infoGlobal.titulo}${
                        infoGlobal.concelho ? ", " + infoGlobal.concelho.toUpperCase() : ""
                    }`
                    : "Portugal";
                document.getElementById("local-profile").innerHTML = [["Solo", bio.solo || "-"], [
                    isEn() ? "Indicative pH" : "pH indicativo",
                    bio.ph_solo || "-",
                ], ["Textura", bio.textura || "-"]].map(([label, value]) =>
                    `<div class="profile-chip"><span>${label}</span><strong>${
                        escapeHtml(value)
                    }</strong></div>`
                ).join("");
            }

            async function init() {
                try {
                    const urls = [
                        "/data/bioregioes.json",
                        "/data/pragas.json",
                        "/data/flora_invasora.json",
                        "/data/fauna_invasora.json",
                        "/data/horticolas_master.json",
                        "/data/dicas.json",
                        "/data/dicas-fotos.json",
                        "/data/trabalhos-campo.json",
                    ];
                    const data = await Promise.all(
                        urls.map((url) =>
                            url === "/data/bioregioes.json"
                                ? window.BioCultureRegion.load({ fallback: false })
                                : fetch(url).then((response) => {
                                    if (!response.ok) throw new Error(url);
                                    return response.json();
                                })
                        ),
                    );
                    let campoDoc;
                    [locationsDB, pragasDB, floraDB, faunaDB, horticolasDB, dicasDB, dicasFotos, campoDoc] = data;
                    campoDB = campoDoc?.trabalhos || [];
                    const saved = localStorage.getItem("biocultura_region");
                    infoGlobal = locationsDB.find((item) => String(item.id) === String(saved)) || null;
                    renderLocalProfile();
                    renderCalendar();
                    fetchWeather();
                    renderCatalog();
                    renderFlora();
                    const requestedGroup = new URLSearchParams(location.search).get("tipo");
                    const pestFilter = document.getElementById("pest-catalog-filter");
                    pestFilter.innerHTML = PEST_GROUPS.map((g) =>
                        `<option value="${g.id}">${isEn() ? g.en : g.pt}</option>`
                    ).join("");
                    if (PEST_GROUPS.some((g) => g.id === requestedGroup)) pestFilter.value = requestedGroup;
                    renderPestCatalog();
                    document.getElementById("catalog-search").addEventListener("input", () => renderCatalog(true));
                    document.getElementById("catalog-filter").addEventListener("change", () => renderCatalog(true));
                    document.getElementById("pest-catalog-search").addEventListener("input", () => renderPestCatalog(true));
                    pestFilter.addEventListener("change", () => renderPestCatalog(true));
                    window.bioFocarLocalizacao = () => {
                        const input = document.getElementById("loc-search-input");
                        if (input) {
                            input.focus();
                            input.style.boxShadow = "0 0 0 3px rgba(64,120,69,.2)";
                            setTimeout(() => input.style.boxShadow = "", 1800);
                        }
                    };
                    document.getElementById("prev-month").onclick = () => {
                        viewedDate = new Date(viewedDate.getFullYear(), viewedDate.getMonth() - 1, 1);
                        renderCalendar();
                    };
                    document.getElementById("next-month").onclick = () => {
                        viewedDate = new Date(viewedDate.getFullYear(), viewedDate.getMonth() + 1, 1);
                        renderCalendar();
                    };
                    if (location.hash) {
                        const target = document.getElementById(location.hash.slice(1));
                        if (target) target.scrollIntoView();
                    }
                } catch (error) {
                    console.error("Erro ao carregar o calendário:", error);
                    document.getElementById("action-grid").innerHTML =
                        '<div class="empty">Não foi possível carregar os dados do calendário.</div>';
                }
            }
            fetch("/sidebar-content.html").then((response) => response.text()).then((html) => {
                document.getElementById("sidebar").innerHTML = html;
                init();
            }).catch(() => init());
        