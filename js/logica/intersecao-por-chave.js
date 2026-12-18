// Itinerários que tocam A e também B (design, decisão 2). A unidade é a
// `chave`, não o `codigo`: variantes de sentido da mesma linha não se misturam.
// Recebe os achados de `itinerariosNoPoligono` e devolve as features de A, uma
// por chave e na ordem de A.
export function intersecaoPorChave(achadosA, achadosB) {
  const chavesDeB = new Set(achadosB.map(({ feature }) => feature.properties.chave));
  const vistas = new Set();
  const resultado = [];
  for (const { feature } of achadosA) {
    const { chave } = feature.properties;
    if (!chavesDeB.has(chave) || vistas.has(chave)) continue;
    vistas.add(chave);
    resultado.push(feature);
  }
  return resultado;
}
