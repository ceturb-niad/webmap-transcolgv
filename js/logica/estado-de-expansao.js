// Conjunto de chaves de nós expandidos (chave do nó da capability
// identidade-da-linha). Vazio ao criar: a árvore abre toda recolhida.
export function criarEstadoDeExpansao(chavesExpandidas = []) {
  const expandidos = new Set(chavesExpandidas);
  return {
    expandido(chave) {
      return expandidos.has(chave);
    },
    alternar(chave) {
      if (expandidos.has(chave)) {
        expandidos.delete(chave);
      } else {
        expandidos.add(chave);
      }
    },
    // Cópia: quem guarda o estado não deve ver mudanças posteriores.
    chaves() {
      return [...expandidos];
    },
  };
}
