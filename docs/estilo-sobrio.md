# Estilo sóbrio do bioCulture

Decidido em dezembro de 2026, depois de uma auditoria ao site inteiro (60 páginas): menos cápsulas, cartões e blocos coloridos, mais texto, filetes e espaço. A cor continua a existir, mas apagada e só onde ajuda a ler.

## Princípios

1. **O conteúdo primeiro.** Sem cartões dentro de blocos com fundo. Cada item é uma linha ou coluna com um **filete fino** em cima (`1px solid #dde4df`).
2. **Sem botões redondos.** Filtros, separadores e ligações são **texto**; o ativo leva um **sublinhado de 2 px** na cor do tema. Ações são ligações sublinhadas em maiúsculas pequenas.
3. **Uma cor por página**, a do tema (`--hero-accent`, definida por `data-hero-theme` em `biocultura-hero-system.css`). Usa-se em etiquetas, números e filetes, misturada com a tinta (`color-mix(... 82%, #1c2a21)`).
4. **Gráficos de um só tom.** Barras num tom suave (36 % da cor do tema sobre branco); só o destaque (Portugal) a cor cheia. Cores diferentes só quando cada cor é uma categoria da legenda. Paleta partilhada em `relatorio-dados.css` (`--s1…--s8`) e `biocultura-graficos.js`.
5. **Tipo de letra:** títulos em Georgia; texto em Source Sans. Nada de Roboto Slab nos títulos.
6. **Fotografias** mantêm-se (cantos até 4–10 px, sem sombra). Só CC0, BY, BY-SA ou domínio público, com crédito. A legenda e o crédito ficam sempre visíveis.
7. **«Voltar» nunca no topo da página:** só na barra fixa (abaixo do cabeçalho) ou mais abaixo.

## Onde está o código

| Folha | Classe no `<body>` | Páginas |
|---|---|---|
| `components/sobrio-paginas.css` | `pagina-sobria` | Conhecimento para cuidar, Sementes, Planeador, ficha de cultura (separadores, filtros, ligações) |
| `components/sobrio-temas.css` | `tema-sobria` (+ `pagina-sobria`) | Água, Solo, Ar, Biodiversidade, Energia, Pecuária, Digital, Mineração, Enologia, Transição ética |
| `components/sobrio-dossies.css` | `dossie-sobrio` | COP31, Comporta, Prospeção, Barroso, Finlândia, BUPi, Mongólia, Douro, Limitar a ultrapassagem |
| `components/sobrio-dados.css` | `dados-sobrio` | Observatório da Terra, Produção agrícola, bioWeb, Aviação, Moda, Ambiente construído, Circuitos curtos, Apoios |
| `components/sobrio-restantes.css` | `resto-sobrio` | Glossário, Produtos, Serviços, Técnicas, Contactos, Manifesto, página inicial, fichas de espécie, produto e notícia, Fogo |
| `pages/calendario-calendario-sobrio.css` | — | Calendário (o modelo de partida) |
| `biocultura-hero-system.css` + `biocultura-sticky-nav.js` | — | Barras fixas: só texto, sublinhado deslizante na cor do tema, sem linhas |

Uma página nova: acrescenta a(s) classe(s) ao `<body>` e liga as folhas correspondentes antes de `</head>`. Se usa componentes novos, junta o seletor à lista de «cartões» da folha em vez de escrever CSS à parte.

## Armadilhas

- **Especificidade:** as folhas das páginas usam `!important`. Os seletores daqui levam o prefixo `html body.<classe>:not(#c1):not(#c2):not(#c3) #main …` e `!important` para ganhar.
- **Estilos inline:** barras e cores postas por JavaScript (`style="background:#…"`) só se anulam com `!important`.
- **Versões escritas à mão:** `?v=` das folhas e scripts muda em **todos** os HTML (e em scripts que as carregam). O runtime `biocultura-i18n-runtime.js` e 13 scripts de página têm versões escritas no código; o servidor local ignora `?v=`, por isso o erro só se vê no site publicado. Depois de publicar, comparar o ficheiro no ar com o local (`cmp`) e esperar ~130 s pela cache.
- **Textos novos:** frases novas no HTML precisam de entrada em `assets/lang/auto/en.json` (e subir a versão do dicionário no runtime).
- **Ligações das barras fixas em inglês:** o `biocultura-sticky-nav.js` retira o « ↓» do fim do texto das ligações. O dicionário tem de ter também a chave **sem a seta** (ex.: «Dos dados à vinha»), senão a ligação fica em português. Testar o inglês com `?lang=en` no endereço (só o cookie não chega: parte do código da página lê o parâmetro).
- **`-webkit-text-fill-color`:** o site força branco em botões ativos; repor com `currentColor`.

## Como medir

```bash
node scripts/estilo/auditar.mjs   # ver o cabeçalho do ficheiro
```

Contagens por página (1440 px): `pilulas`, `cartoes`, `blocos`, `fortes`, `sombras`. **Meta:** zero cápsulas, cartões e blocos; no máximo 2 cores fortes (marcadores). Em dezembro de 2026 o total do site passou de 3040 pontos (cápsulas ×1, cartões ×2, blocos ×4, cores fortes ×3) para cerca de 100. Verificar também o telemóvel (sem transbordo horizontal) e o inglês.

## O que fica de propósito

Fotografias e ilustrações; ícones redondos das castas; números dentro de círculo nos passos; marcadores da legenda do mapa; imagens circulares dos cabeçalhos; gráficos de partes de um total com uma cor por categoria.
