import { pontoNoPoligono } from './ponto-no-poligono.js';

// Parâmetros de interseção mais próximos que isto são o mesmo ponto (passagem
// exata por um vértice do polígono gera o mesmo parâmetro nos dois lados).
const IGUALDADE_DE_T = 1e-12;

function cruzado(a, b) {
  return a[0] * b[1] - a[1] * b[0];
}

// Parâmetros t, em [0, 1], em que o segmento p-q toca o lado a-b.
function parametrosDeContato(p, q, a, b) {
  const d = [q[0] - p[0], q[1] - p[1]];
  const e = [b[0] - a[0], b[1] - a[1]];
  const ap = [a[0] - p[0], a[1] - p[1]];
  const denominador = cruzado(d, e);
  if (denominador !== 0) {
    const t = cruzado(ap, e) / denominador;
    const u = cruzado(ap, d) / denominador;
    const folga = IGUALDADE_DE_T;
    return t >= -folga && t <= 1 + folga && u >= -folga && u <= 1 + folga
      ? [Math.max(0, Math.min(1, t))]
      : [];
  }
  if (cruzado(ap, d) !== 0) return [];
  // Paralelos e colineares: as pontas do lado que caem sobre o segmento.
  const comprimentoAoQuadrado = d[0] * d[0] + d[1] * d[1];
  return [a, b]
    .map((ponta) => ((ponta[0] - p[0]) * d[0] + (ponta[1] - p[1]) * d[1]) / comprimentoAoQuadrado)
    .filter((t) => t >= 0 && t <= 1);
}

function pontoEm(p, q, t) {
  if (t === 0) return p;
  if (t === 1) return q;
  return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
}

// Trechos [t0, t1] do segmento p-q que estão dentro do polígono ou sobre o
// contorno. Um contato num só ponto é o trecho [t, t].
function trechosDoSegmento(p, q, anel) {
  const lados = anel.slice(0, -1).map((a, i) => [a, anel[i + 1]]);
  const contatos = new Set();
  for (const [a, b] of lados) {
    for (const t of parametrosDeContato(p, q, a, b)) contatos.add(t);
  }
  const ts = [0, ...contatos, 1].sort((x, y) => x - y);
  const unicos = [];
  for (const t of ts) {
    if (unicos.length === 0 || t - unicos[unicos.length - 1] > IGUALDADE_DE_T) unicos.push(t);
  }
  const pontoDentro = unicos.map((t) =>
    contatos.has(t) ? true : pontoNoPoligono(pontoEm(p, q, t), anel),
  );
  const trechos = [];
  let aberto = null;
  const fechar = () => {
    if (aberto !== null) trechos.push(aberto);
    aberto = null;
  };
  unicos.forEach((t, i) => {
    if (pontoDentro[i]) {
      if (aberto === null) aberto = [t, t];
      else aberto[1] = t;
    } else {
      fechar();
    }
    if (i + 1 < unicos.length) {
      const meio = (t + unicos[i + 1]) / 2;
      if (pontoNoPoligono(pontoEm(p, q, meio), anel)) {
        if (aberto === null) aberto = [t, t];
        aberto[1] = unicos[i + 1];
        pontoDentro[i + 1] = true;
      } else {
        fechar();
      }
    }
  });
  fechar();
  return trechos;
}

// Pedaços do traçado que estão dentro do polígono, cortados no contorno
// (design, decisão 7). A mesma conta responde "toca" (há ao menos um pedaço) e
// "o que desenhar". `anel` é fechado (primeiro ponto repetido no fim). Ponto
// isolado vira um pedaço de dois vértices iguais, que é linha válida em GeoJSON.
export function recortarNoPoligono(coordenadas, anel) {
  const pedacos = [];
  let atual = null;

  function fecharPedaco() {
    if (atual === null) return;
    pedacos.push(atual.length === 1 ? [atual[0], atual[0]] : atual);
    atual = null;
  }

  function acrescentar(ponto) {
    const ultimo = atual[atual.length - 1];
    if (ultimo[0] !== ponto[0] || ultimo[1] !== ponto[1]) atual.push(ponto);
  }

  if (coordenadas.length === 1 && pontoNoPoligono(coordenadas[0], anel)) {
    return [[coordenadas[0], coordenadas[0]]];
  }
  for (let i = 0; i + 1 < coordenadas.length; i++) {
    const p = coordenadas[i];
    const q = coordenadas[i + 1];
    const degenerado = p[0] === q[0] && p[1] === q[1];
    const trechos = degenerado
      ? pontoNoPoligono(p, anel) ? [[0, 0]] : []
      : trechosDoSegmento(p, q, anel);
    if (trechos.length === 0) fecharPedaco();
    for (const [t0, t1] of trechos) {
      if (atual !== null && t0 === 0) {
        // Continua o pedaço que terminou no fim do segmento anterior.
      } else {
        fecharPedaco();
        atual = [pontoEm(p, q, t0)];
      }
      if (t1 > t0) acrescentar(pontoEm(p, q, t1));
      if (t1 < 1) fecharPedaco();
    }
  }
  fecharPedaco();
  return pedacos;
}
