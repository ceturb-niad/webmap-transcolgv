// Casa única da ordem das linhas. Usa a comparação padrão de strings (unidades
// UTF-16) e não localeCompare: a ordem determina cores e não pode variar com o
// locale da máquina.

const DIGITOS_INICIAIS = /^(\d+)([\s\S]*)$/;

function separar(linha) {
  const achado = DIGITOS_INICIAIS.exec(linha);
  if (achado === null) {
    return { numero: null, resto: linha };
  }
  // Sem zeros à esquerda e comparados como texto (comprimento, depois conteúdo):
  // vale para qualquer quantidade de dígitos, sem o limite de precisão do Number.
  return { numero: achado[1].replace(/^0+(?=\d)/, ''), resto: achado[2] };
}

function comparar(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function compararLinhas(linhaA, linhaB) {
  const a = separar(linhaA);
  const b = separar(linhaB);
  if (a.numero === null || b.numero === null) {
    if (a.numero === b.numero) {
      return comparar(a.resto, b.resto);
    }
    return a.numero === null ? 1 : -1;
  }
  if (a.numero.length !== b.numero.length) {
    return a.numero.length - b.numero.length;
  }
  return comparar(a.numero, b.numero) || comparar(a.resto, b.resto);
}

// Devolve uma cópia; Array.prototype.sort é estável, então o empate total
// mantém a ordem de entrada.
export function ordenarLinhas(itens, obterLinha = (item) => item) {
  return [...itens].sort((a, b) => compararLinhas(obterLinha(a), obterLinha(b)));
}
