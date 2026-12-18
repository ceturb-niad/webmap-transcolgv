import { buscaVazia, criarTesteDeLinha } from './buscar-linhas.js';

// O filtro opera só sobre a visibilidade dos nós: recebe a hierarquia e o
// texto, nunca o estado de seleção.
function podar(no, correspondeLinha, expandir) {
  if (no.nivel === 'linha') {
    return correspondeLinha(no.rotulo) ? no : null;
  }
  const filhos = no.filhos.map((filho) => podar(filho, correspondeLinha, expandir)).filter(Boolean);
  if (filhos.length === 0) {
    return null;
  }
  expandir.push(no.chave);
  return { ...no, filhos };
}

// `expansao` lista os grupos e subgrupos com resultado (expandidos até a
// linha); as linhas ficam fora, então as features continuam fechadas. Sem
// texto útil não há filtro: devolve a árvore inteira e `expansao` nulo.
export function filtrarArvore(hierarquia, texto) {
  if (buscaVazia(texto)) {
    return { filtrando: false, arvore: hierarquia, expansao: null, semResultado: false };
  }
  const correspondeLinha = criarTesteDeLinha(texto);
  const expansao = [];
  const arvore = hierarquia.map((grupo) => podar(grupo, correspondeLinha, expansao)).filter(Boolean);
  return { filtrando: true, arvore, expansao, semResultado: arvore.length === 0 };
}
