import { grupoNormalizado } from './chave-do-par.js';
import { compararLinhas } from './ordenar-linhas.js';
import { compararRotulos } from './ordenar-grupos.js';

function codigoOuNulo(codigo) {
  return typeof codigo === 'string' && codigo.trim() !== '' ? codigo : null;
}

// Sem código vai por último dentro do grupo.
function compararItens(a, b) {
  if (a.codigo === null || b.codigo === null) {
    if (a.codigo === b.codigo) return 0;
    return a.codigo === null ? 1 : -1;
  }
  return compararLinhas(a.codigo, b.codigo);
}

// Resumo do que a busca achou (design, decisão 4). Linhas são os `codigo`
// distintos não vazios; itinerários, as `chave` distintas. A soma das linhas
// por grupo pode passar do total quando um `codigo` está em dois grupos.
// `grupo` é o valor normalizado (agrupamento); `rotulo` é o que vai à tela.
export function resumirArea(achados, { rotuloSemGrupo }) {
  const porGrupo = new Map();
  const chavesTotais = new Set();
  const codigosTotais = new Set();
  for (const { feature } of achados) {
    const { chave, grupo, nome } = feature.properties;
    const codigo = codigoOuNulo(feature.properties.codigo);
    const normalizado = grupoNormalizado(grupo);
    if (!porGrupo.has(normalizado)) {
      porGrupo.set(normalizado, {
        grupo: normalizado,
        rotulo: grupo ?? rotuloSemGrupo,
        chaves: new Set(),
        codigos: new Set(),
        itens: new Map(),
      });
    }
    const resumoDoGrupo = porGrupo.get(normalizado);
    chavesTotais.add(chave);
    if (codigo !== null) codigosTotais.add(codigo);
    if (resumoDoGrupo.chaves.has(chave)) continue;
    resumoDoGrupo.chaves.add(chave);
    if (codigo !== null) resumoDoGrupo.codigos.add(codigo);
    // Itinerários sem código caem todos no item de código nulo.
    if (!resumoDoGrupo.itens.has(codigo)) resumoDoGrupo.itens.set(codigo, []);
    resumoDoGrupo.itens.get(codigo).push(nome);
  }
  const grupos = [...porGrupo.values()]
    .sort((a, b) => compararRotulos(a.rotulo, b.rotulo))
    .map(({ grupo, rotulo, chaves, codigos, itens }) => ({
      grupo,
      rotulo,
      linhas: codigos.size,
      itinerarios: chaves.size,
      itens: [...itens]
        .map(([codigo, nomes]) => ({ codigo, nomes: nomes.sort(compararLinhas) }))
        .sort(compararItens),
    }));
  return { linhas: codigosTotais.size, itinerarios: chavesTotais.size, grupos };
}
