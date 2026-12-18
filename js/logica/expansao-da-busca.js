import { filtrarArvore } from './filtrar-arvore.js';
import { criarEstadoDeExpansao } from './estado-de-expansao.js';

// Guarda e restauração da expansão: o estado normal nunca é tocado durante a
// busca. A busca tem um estado próprio, recalculado a cada texto e alterado
// pelas ações manuais; apagar o texto o descarta, e o estado normal reaparece
// exatamente como estava.
export function criarExpansaoDaBusca(hierarquia, estadoNormal = criarEstadoDeExpansao()) {
  let filtro = filtrarArvore(hierarquia, '');
  let estadoDaBusca = null;

  return {
    definirTexto(texto) {
      filtro = filtrarArvore(hierarquia, texto);
      estadoDaBusca = filtro.filtrando ? criarEstadoDeExpansao(filtro.expansao) : null;
    },
    alternar(chave) {
      (estadoDaBusca ?? estadoNormal).alternar(chave);
    },
    expandido(chave) {
      return (estadoDaBusca ?? estadoNormal).expandido(chave);
    },
    visao() {
      return { arvore: filtro.arvore, semResultado: filtro.semResultado, filtrando: filtro.filtrando };
    },
  };
}
