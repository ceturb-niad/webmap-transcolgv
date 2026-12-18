// Distância, em graus, abaixo da qual um ponto conta como sobre o lado. Cobre o
// arredondamento de pontos calculados na borda (um milionésimo de milímetro).
const TOLERANCIA = 1e-11;

function distanciaAoSegmento(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const comprimentoAoQuadrado = dx * dx + dy * dy;
  const t =
    comprimentoAoQuadrado === 0
      ? 0
      : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / comprimentoAoQuadrado));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

// Dentro ou sobre o contorno (design, decisão 7). Aceita o anel aberto ou com o
// primeiro ponto repetido no fim.
export function pontoNoPoligono(ponto, anel) {
  const [x, y] = ponto;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  const n =
    anel.length > 1 && anel[0][0] === anel[anel.length - 1][0] && anel[0][1] === anel[anel.length - 1][1]
      ? anel.length - 1
      : anel.length;
  let dentro = false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const a = anel[j];
    const b = anel[i];
    if (distanciaAoSegmento(ponto, a, b) <= TOLERANCIA) return true;
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) {
      dentro = !dentro;
    }
  }
  return dentro;
}
