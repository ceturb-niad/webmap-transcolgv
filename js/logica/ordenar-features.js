// Casa única da ordem das features do par; é a ordem que a seleção usa para
// derivar as cores. Comparação padrão de strings, nunca localeCompare.

export function compararNomes(nomeA, nomeB) {
  if (nomeA < nomeB) return -1;
  if (nomeA > nomeB) return 1;
  return 0;
}

// Devolve uma cópia; o sort estável mantém a ordem de entrada nos empates.
export function ordenarFeatures(features) {
  return [...features].sort((a, b) => compararNomes(a.properties.nome, b.properties.nome));
}
