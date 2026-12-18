// Entre as features sob o ponto clicado, fica só o que está ligado: o que está
// desligado não está desenhado. Consulta a seleção no momento do clique. O
// mapa pode devolver a mesma feature mais de uma vez (cortes de tile), por isso
// a deduplicação pela `chave`.
export function featuresLigadasSobOClique(featuresSobOClique, selecao) {
  const vistas = new Set();
  const itens = [];
  for (const { properties } of featuresSobOClique) {
    const { chave, nome, linha, grupo, extensao_km: extensaoKm } = properties;
    if (!selecao.ligada(chave) || vistas.has(chave)) continue;
    vistas.add(chave);
    itens.push({ nome, linha, grupo, extensaoKm });
  }
  return itens;
}
