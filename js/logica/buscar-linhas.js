// Busca só em `linha`: `nome` e `codigo` ficam de fora de propósito (design,
// decisão 7). Trecho, não prefixo, para "10" achar "010".

// Decomposição Unicode e remoção das marcas combinantes tiram os acentos.
export function normalizarTextoDeBusca(texto) {
  return texto.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function buscaVazia(texto) {
  return normalizarTextoDeBusca(texto) === '';
}

// Devolve uma função de teste sobre o valor de `linha`; normaliza o texto
// digitado uma única vez por busca.
export function criarTesteDeLinha(texto) {
  const procurado = normalizarTextoDeBusca(texto);
  return (linha) => normalizarTextoDeBusca(linha).includes(procurado);
}
