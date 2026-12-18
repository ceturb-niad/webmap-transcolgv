import { geometriaDoChevron } from '../logica/geometria-do-chevron.js';
import { iconesDasSetas } from '../logica/icones-das-setas.js';

function desenharChevron(geometria, { cor, largura, opacidade, pixelRatio }) {
  const tamanho = Math.round(geometria.lado * pixelRatio);
  const canvas = document.createElement('canvas');
  canvas.width = tamanho;
  canvas.height = tamanho;
  const contexto = canvas.getContext('2d');
  contexto.scale(pixelRatio, pixelRatio);
  contexto.globalAlpha = opacidade;
  contexto.strokeStyle = cor;
  contexto.lineWidth = largura;
  contexto.lineCap = 'round';
  contexto.lineJoin = 'round';
  contexto.beginPath();
  geometria.pontos.forEach(([x, y], indice) => {
    if (indice === 0) contexto.moveTo(x, y);
    else contexto.lineTo(x, y);
  });
  contexto.stroke();
  return contexto.getImageData(0, 0, tamanho, tamanho);
}

// Um ícone por cor distinta das features carregadas e um de contorno, em canvas
// comum (sem SDF). Devolve os nomes, que as camadas de símbolo usam.
export function registrarIconesDasSetas({ mapa, features, config }) {
  const { contorno, linha } = config.itinerario;
  const { setas } = config;
  const geometria = geometriaDoChevron({ contorno, linha, setas });
  const { pixelRatio } = setas;
  const icones = iconesDasSetas(features);
  mapa.addImage(
    icones.contorno,
    desenharChevron(geometria, {
      cor: contorno.cor,
      largura: geometria.larguraDoContorno,
      opacidade: contorno.opacidade,
      pixelRatio,
    }),
    { pixelRatio },
  );
  for (const { cor, nome } of icones.porCor) {
    mapa.addImage(
      nome,
      desenharChevron(geometria, { cor, largura: geometria.larguraDaCor, opacidade: 1, pixelRatio }),
      { pixelRatio },
    );
  }
  return icones;
}
