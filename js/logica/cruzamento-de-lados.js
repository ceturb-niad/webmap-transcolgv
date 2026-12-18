// Cruzamento de lados em longitude e latitude (design, decisão 4). Em uma área
// de poucos quilômetros a escala é quase linear, então a interseção de
// segmentos dispensa projeção (hipótese conferida em teste com polígono real).

function orientacao(a, b, c) {
  const valor = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (valor > 0) return 1;
  if (valor < 0) return -1;
  return 0;
}

// Dado que a, b e c são colineares, c está sobre o segmento a-b.
function dentroDaCaixa(a, b, c) {
  return (
    c[0] >= Math.min(a[0], b[0]) &&
    c[0] <= Math.max(a[0], b[0]) &&
    c[1] >= Math.min(a[1], b[1]) &&
    c[1] <= Math.max(a[1], b[1])
  );
}

// Dois segmentos têm algum ponto em comum: cruzamento, encosto ou sobreposição.
// Quem chama decide quais pares comparar (lados adjacentes ficam de fora).
export function segmentosSeCruzam(a, b, c, d) {
  const o1 = orientacao(a, b, c);
  const o2 = orientacao(a, b, d);
  const o3 = orientacao(c, d, a);
  const o4 = orientacao(c, d, b);
  if (o1 !== o2 && o3 !== o4) return true;
  if (o1 === 0 && dentroDaCaixa(a, b, c)) return true;
  if (o2 === 0 && dentroDaCaixa(a, b, d)) return true;
  if (o3 === 0 && dentroDaCaixa(c, d, a)) return true;
  if (o4 === 0 && dentroDaCaixa(c, d, b)) return true;
  return false;
}

function igual(p, q) {
  return p[0] === q[0] && p[1] === q[1];
}

// Lados adjacentes a-b e b-c só contam se um dobra sobre o outro (colineares e
// do mesmo lado de b); compartilhar o vértice b é o normal.
function adjacentesSeSobrepoem(a, b, c) {
  if (orientacao(a, b, c) !== 0) return false;
  return (a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1]) > 0;
}

// Marcar: o lado do último vértice até `novo` contra a linha aberta.
export function ladoNovoCruza(vertices, novo) {
  const n = vertices.length;
  if (n < 2) return false;
  const ultimo = vertices[n - 1];
  if (adjacentesSeSobrepoem(vertices[n - 2], ultimo, novo)) return true;
  for (let i = 0; i + 1 < n - 1; i++) {
    if (segmentosSeCruzam(vertices[i], vertices[i + 1], ultimo, novo)) return true;
  }
  return false;
}

// Fechar: o lado do último ao primeiro vértice contra os lados do meio.
export function fechamentoCruza(vertices) {
  const n = vertices.length;
  if (n < 3) return false;
  const ultimo = vertices[n - 1];
  const primeiro = vertices[0];
  if (adjacentesSeSobrepoem(vertices[n - 2], ultimo, primeiro)) return true;
  if (adjacentesSeSobrepoem(ultimo, primeiro, vertices[1])) return true;
  for (let i = 1; i + 1 < n - 1; i++) {
    if (segmentosSeCruzam(vertices[i], vertices[i + 1], ultimo, primeiro)) return true;
  }
  return false;
}

// Polígono fechado: algum par de lados não adjacentes se toca, ou algum par
// adjacente dobra sobre si. Serve a mover, incluir e excluir.
export function contornoSeCruza(vertices) {
  const n = vertices.length;
  if (n < 3) return false;
  for (let i = 0; i < n; i++) {
    const a = vertices[i];
    const b = vertices[(i + 1) % n];
    if (adjacentesSeSobrepoem(a, b, vertices[(i + 2) % n])) return true;
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (segmentosSeCruzam(a, b, vertices[j], vertices[(j + 1) % n])) return true;
    }
  }
  return false;
}
