// Topo e altura máxima da caixa fixa, entre o seletor de base e o bloco de
// datas. `seletor` e `datas` são { topo, base } em pixels do contêiner do mapa.
// Bloco de datas sem altura (oculto) não limita: vale a base do mapa.
export function limitesDaCaixaFixa({ seletor, datas, alturaDoMapa, folga }) {
  const topo = seletor.base + folga;
  const base = datas.base > datas.topo ? datas.topo - folga : alturaDoMapa - folga;
  return { topo, alturaMaxima: Math.max(0, base - topo) };
}
