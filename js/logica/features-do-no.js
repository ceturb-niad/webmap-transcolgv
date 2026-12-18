// Recebe um nó da visão atual (já podado pelo filtro, se houver), então o
// resultado é o conjunto visível: só as linhas que o filtro mostra entram.
export function featuresDoNo(no) {
  if (no.nivel === 'linha') return no.features;
  return no.filhos.flatMap(featuresDoNo);
}
