// A largura vem da medida real da caixa lateral, não da largura de referência
// da configuração: a caixa é min(referência, 40vw) e muda com a janela.
export function paddingDoEnquadramento(larguraMedidaDaCaixa, folga) {
  return {
    top: folga,
    right: folga,
    bottom: folga,
    left: larguraMedidaDaCaixa + folga,
  };
}

// Opções de enquadramento prontas para o mapa; o zoom máximo vem da
// configuração para não aproximar demais uma feature curta.
export function opcoesDoEnquadramento({ larguraMedidaDaCaixa, enquadramento }) {
  return {
    padding: paddingDoEnquadramento(larguraMedidaDaCaixa, enquadramento.folga),
    maxZoom: enquadramento.zoomMaximo,
  };
}

// Só enquadra o que o gancho da seleção entregou; as regras de o que entregar
// são da seleção. Sem conjunto, não há enquadramento.
export function conjuntoAEnquadrar(conjuntoDoGancho) {
  if (!Array.isArray(conjuntoDoGancho) || conjuntoDoGancho.length === 0) {
    return null;
  }
  return conjuntoDoGancho;
}

function percorrerPosicoes(coordenadas, aoVisitar) {
  if (typeof coordenadas[0] === 'number') {
    aoVisitar(coordenadas);
    return;
  }
  for (const interna of coordenadas) {
    percorrerPosicoes(interna, aoVisitar);
  }
}

// Retângulo [[oeste, sul], [leste, norte]] que cobre o conjunto, ou null se
// nenhuma geometria tem posição.
export function limitesDoConjunto(features) {
  let oeste = Infinity;
  let sul = Infinity;
  let leste = -Infinity;
  let norte = -Infinity;
  for (const feature of features) {
    percorrerPosicoes(feature.geometry?.coordinates ?? [], ([longitude, latitude]) => {
      oeste = Math.min(oeste, longitude);
      leste = Math.max(leste, longitude);
      sul = Math.min(sul, latitude);
      norte = Math.max(norte, latitude);
    });
  }
  return Number.isFinite(oeste) ? [[oeste, sul], [leste, norte]] : null;
}

// As features ligadas, na ordem das features; vazio se nenhuma está ligada.
export function featuresLigadas(features, chavesLigadas) {
  const ligadas = new Set(chavesLigadas);
  return features.filter((feature) => ligadas.has(feature.properties.chave));
}

// Opções do botão "Enquadrar seleção". Com a caixa fixa de resultado exibida,
// a direita reserva a largura dela, limitada a uma fração do mapa para a
// reserva não engolir a área visível.
export function opcoesDaSelecao({
  larguraDaCaixaLateral,
  larguraDaCaixaFixa,
  larguraDoMapa,
  enquadramento,
}) {
  const { folga, zoomMaximo, fracaoMaximaDaCaixa } = enquadramento;
  const direita = larguraDaCaixaFixa > 0
    ? Math.min(larguraDaCaixaFixa + folga, fracaoMaximaDaCaixa * larguraDoMapa)
    : folga;
  return {
    padding: { top: folga, right: direita, bottom: folga, left: larguraDaCaixaLateral + folga },
    maxZoom: zoomMaximo,
  };
}
