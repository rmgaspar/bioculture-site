import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { escolher, seguinte, hojeEmLisboa } = require("../../assets/js/dia-mundial.js");
const { datas } = JSON.parse(readFileSync("data/datas-assinalar.json", "utf8"));
const fotos = JSON.parse(readFileSync("data/fotos-capitulos.json", "utf8")).inicio;

test("as datas existem, são únicas e têm texto em PT e EN", () => {
    assert.ok(datas.length >= 14);
    const ids = new Set();
    for (const x of datas) {
        assert.ok(!ids.has(x.id), `id repetido: ${x.id}`);
        ids.add(x.id);
        const t = new Date(Date.UTC(2027, x.mes - 1, x.dia)); // 2027 não é bissexto: 29 de fevereiro não existe
        assert.equal(t.getUTCMonth() + 1, x.mes, `${x.id}: mês/dia inválido`);
        assert.equal(t.getUTCDate(), x.dia, `${x.id}: mês/dia inválido`);
        assert.match(x.tom, /^#[0-9a-f]{6}$/i, `${x.id}: cor inválida`);
        for (const L of ["pt", "en"]) {
            for (const k of ["nome", "frase", "numero", "numero_texto", "ligacao"])
                assert.ok(x[L]?.[k]?.trim(), `${x.id}: falta ${L}.${k}`);
            assert.match(x[L].numero, /\d/, `${x.id}: o número precisa de algarismos`);
        }
        assert.notEqual(x.pt.frase, x.en.frase, `${x.id}: frase EN igual à PT`);
    }
});

test("cada data liga a uma página do site e tem fotografia com crédito", () => {
    for (const x of datas) {
        assert.ok(existsSync(x.pagina.slice(1)), `${x.id}: a página ${x.pagina} não existe`);
        const f = fotos[x.foto];
        assert.ok(f, `${x.id}: a fotografia «${x.foto}» não está em fotos-capitulos.json (inicio)`);
        assert.ok(f.autor && f.licenca && f.alt?.pt && f.alt?.en, `${x.id}: fotografia sem autor, licença ou texto alternativo`);
        assert.ok(existsSync(`images/${f.ficheiro}`), `${x.id}: o ficheiro images/${f.ficheiro} não existe`);
    }
});

test("o cartão aparece no dia anterior e no próprio dia, e sai a seguir", () => {
    const ver = (iso) => escolher(datas, iso).map((x) => `${x.id}:${x.quando}`);
    assert.deepEqual(ver("2026-12-04"), ["solo:amanha"]);
    assert.deepEqual(ver("2026-12-05"), ["solo:hoje"]);
    assert.deepEqual(ver("2026-12-06"), []);
    // 21 e 22 de março são seguidos: no dia 21 há dois cartões, o de hoje primeiro.
    assert.deepEqual(ver("2027-03-21"), ["florestas:hoje", "agua:amanha"]);
    assert.deepEqual(ver("2027-03-20"), ["florestas:amanha"]);
    // O fim do ano e o fim de fevereiro passam bem para o dia seguinte.
    assert.equal(seguinte("2026-12-31"), "2027-01-01");
    assert.equal(seguinte("2028-02-28"), "2028-02-29");
    assert.deepEqual(ver("2027-02-01"), ["zonas-humidas:amanha"]);
});

test("a data de Lisboa não depende do fuso do navegador", () => {
    // 23h30 de 4 de dezembro em Lisboa (UTC no inverno) ainda é dia 4; 00h30 em Lisboa já é dia 5.
    assert.equal(hojeEmLisboa(new Date("2026-12-04T23:30:00Z")), "2026-12-04");
    assert.equal(hojeEmLisboa(new Date("2026-12-05T00:30:00Z")), "2026-12-05");
    // No verão (UTC+1), 23h30 UTC já é dia seguinte em Lisboa.
    assert.equal(hojeEmLisboa(new Date("2027-06-04T23:30:00Z")), "2027-06-05");
});
