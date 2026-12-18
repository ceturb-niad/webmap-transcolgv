// Funções puras sobre o polígono como lista de vértices [longitude, latitude],
// sem repetir o primeiro no fim (o anel do GeoJSON é montado por quem entrega).

// Um ponto médio por lado; o último lado é o de fechamento.
export function pontosMediosDosLados(vertices) {
  if (vertices.length < 2) return [];
  return vertices.map(([x1, y1], i) => {
    const [x2, y2] = vertices[(i + 1) % vertices.length];
    return [(x1 + x2) / 2, (y1 + y2) / 2];
  });
}

// Fórmula do cadarço: positiva no sentido anti-horário, nula se alinhados.
export function areaAssinada(vertices) {
  let soma = 0;
  for (let i = 0; i < vertices.length; i++) {
    const [x1, y1] = vertices[i];
    const [x2, y2] = vertices[(i + 1) % vertices.length];
    soma += x1 * y2 - x2 * y1;
  }
  return soma / 2;
}

// [oeste, sul, leste, norte], ou null sem vértices.
export function caixaEnvolvente(vertices) {
  if (vertices.length === 0) return null;
  let oeste = Infinity;
  let sul = Infinity;
  let leste = -Infinity;
  let norte = -Infinity;
  for (const [x, y] of vertices) {
    if (x < oeste) oeste = x;
    if (x > leste) leste = x;
    if (y < sul) sul = y;
    if (y > norte) norte = y;
  }
  return [oeste, sul, leste, norte];
}

export function centroDaCaixa(vertices) {
  const caixa = caixaEnvolvente(vertices);
  if (caixa === null) return null;
  return [(caixa[0] + caixa[2]) / 2, (caixa[1] + caixa[3]) / 2];
}
