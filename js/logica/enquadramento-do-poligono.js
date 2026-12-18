import { caixaEnvolvente } from './geometria-do-poligono.js';

// Enquadramento ao fechar o polígono (design, decisão 7). Sem `maxZoom`: valem
// os limites do mapa. A largura da caixa lateral e a da caixa de resultado são
// as medidas na tela; a da caixa de resultado é limitada a uma fração do mapa
// para não esmagar o polígono.
export function enquadramentoDoPoligono({
  anel,
  larguraDaCaixaLateral,
  larguraDaCaixa,
  larguraDoMapa,
  folga,
  margemPx,
  fracaoMaximaDaCaixa,
  duracaoMs,
}) {
  const [oeste, sul, leste, norte] = caixaEnvolvente(anel);
  return {
    limites: [[oeste, sul], [leste, norte]],
    opcoes: {
      padding: {
        top: margemPx,
        bottom: margemPx,
        left: larguraDaCaixaLateral + folga,
        right: Math.min(larguraDaCaixa + folga, fracaoMaximaDaCaixa * larguraDoMapa),
      },
      duration: duracaoMs,
    },
  };
}
