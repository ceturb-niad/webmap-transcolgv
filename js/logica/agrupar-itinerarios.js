import { grupoNormalizado } from './chave-do-par.js';
import { compararLinhas } from './ordenar-linhas.js';
import { compararRotulos } from './ordenar-grupos.js';

function codigoOuNulo(codigo) {
  return typeof codigo === 'string' && codigo.trim() !== '' ? codigo : null;
}

// Sem código vai por último dentro do grupo, como no resumo da área; o nome
// desempata itinerários do mesmo código.
function compararItens(a, b) {
  if (a.codigo === null || b.codigo === null) {
    if (a.codigo === b.codigo) return compararLinhas(a.nome, b.nome);
    return a.codigo === null ? 1 : -1;
  }
  return compararLinhas(a.codigo, b.codigo) || compararLinhas(a.nome, b.nome);
}

// Lista do pré-resultado e do resultado (design, decisão 7). Precisa da `chave`
// de cada itinerário, que `resumirArea` não devolve. `grupo` é o valor
// normalizado; `rotulo` é o que vai à tela. O texto dos dados passa sem
// tratamento: quem o põe no DOM usa textContent.
export function agruparItinerarios(achados, { rotuloSemGrupo }) {
  const porGrupo = new Map();
  const vistas = new Set();
  for (const { feature } of achados) {
    const { chave, grupo, nome } = feature.properties;
    if (vistas.has(chave)) continue;
    vistas.add(chave);
    const normalizado = grupoNormalizado(grupo);
    if (!porGrupo.has(normalizado)) {
      porGrupo.set(normalizado, { grupo: normalizado, rotulo: grupo ?? rotuloSemGrupo, itens: [] });
    }
    porGrupo.get(normalizado).itens.push({
      chave,
      codigo: codigoOuNulo(feature.properties.codigo),
      nome,
    });
  }
  const grupos = [...porGrupo.values()].sort((a, b) => compararRotulos(a.rotulo, b.rotulo));
  for (const grupo of grupos) grupo.itens.sort(compararItens);
  return { total: vistas.size, grupos };
}
