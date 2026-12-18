function distancia(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// Qual ponta da linha aberta o cursor atrai para fechar (design, decisão 3).
// Em pixels de tela. Só atrai abaixo da distância (a igual não atrai) e só a
// partir do mínimo de vértices.
export function alvoDeFechamento({ cursor, primeiro, ultimo, quantidade, minimo, atracaoPx }) {
  if (!cursor || !primeiro || !ultimo) return null;
  if (!(quantidade >= minimo) || !Number.isFinite(atracaoPx)) return null;
  const dPrimeiro = distancia(cursor, primeiro);
  const dUltimo = distancia(cursor, ultimo);
  const primeiroAtrai = dPrimeiro < atracaoPx;
  const ultimoAtrai = dUltimo < atracaoPx;
  if (primeiroAtrai && ultimoAtrai) return dUltimo < dPrimeiro ? 'ultimo' : 'primeiro';
  if (primeiroAtrai) return 'primeiro';
  if (ultimoAtrai) return 'ultimo';
  return null;
}
