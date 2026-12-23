import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// Registos de espécies fundidos: o identificador antigo continua a abrir a ficha que ficou.
const ler = (f) => JSON.parse(readFileSync(f, 'utf8'));
const master = ler('data/especies_master.json');
for (const [antigo, novo] of Object.entries(ler('data/especies-alias.json'))) {
  assert(!master[antigo], `${antigo}: está no catálogo e na lista de fundidos`);
  assert(master[novo], `${antigo}: aponta para ${novo}, que não existe`);
}
for (const local of ler('data/bioregioes.json')) {
  const ids = local.biomas?.especies_ids ?? [];
  assert.equal(new Set(ids).size, ids.length, `${local.id}: espécies repetidas`);
  for (const id of ids) assert(master[id], `${local.id}: espécie desconhecida (${id})`);
}
console.log('Catálogo de espécies: registos fundidos e listas por localidade consistentes.');
