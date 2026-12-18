import { criarPlanoLocal } from './geometria-local.js';

// Folga relativa para a tangente: sem ela, o erro de arredondamento da ida e
// volta entre graus e metros decidiria, ao acaso, se "distância igual ao raio"
// toca.
const FOLGA_RELATIVA = 1e-9;

// Pedaços do traçado que estão dentro do círculo, cortados na borda (design,
// decisão 2). A mesma conta responde "toca" (há ao menos um pedaço) e "o que
// desenhar". Cada pedaço é uma lista de coordenadas; ponto isolado vira um
// pedaço de dois vértices iguais, que é uma linha válida em GeoJSON.
export function recortarNoCirculo(coordenadas, centro, raioEmMetros) {
  const plano = criarPlanoLocal(centro);
  const raioAoQuadrado = raioEmMetros * raioEmMetros;
  const limite = raioAoQuadrado * (1 + FOLGA_RELATIVA);
  const pedacos = [];
  let atual = null;

  function fechar() {
    if (atual === null) return;
    pedacos.push(atual.length === 1 ? [atual[0], atual[0]] : atual);
    atual = null;
  }

  function tratarPonto(coordenada) {
    const [x, y] = plano.paraMetros(coordenada);
    if (x * x + y * y > limite) {
      fechar();
      return;
    }
    if (atual === null) atual = [coordenada];
  }

  if (coordenadas.length === 1) {
    tratarPonto(coordenadas[0]);
  }
  for (let i = 0; i + 1 < coordenadas.length; i++) {
    const inicio = coordenadas[i];
    const fim = coordenadas[i + 1];
    const [px, py] = plano.paraMetros(inicio);
    const [qx, qy] = plano.paraMetros(fim);
    const dx = qx - px;
    const dy = qy - py;
    const comprimentoAoQuadrado = dx * dx + dy * dy;
    if (comprimentoAoQuadrado === 0) {
      tratarPonto(inicio);
      continue;
    }
    // Ponto da reta mais próximo do centro, em fração do segmento.
    const tDoMaisProximo = -(px * dx + py * dy) / comprimentoAoQuadrado;
    const mx = px + tDoMaisProximo * dx;
    const my = py + tDoMaisProximo * dy;
    const sobra = raioAoQuadrado - (mx * mx + my * my);
    if (sobra < -raioAoQuadrado * FOLGA_RELATIVA) {
      fechar();
      continue;
    }
    const meiaCorda = Math.sqrt(Math.max(sobra, 0) / comprimentoAoQuadrado);
    const t0 = Math.max(0, tDoMaisProximo - meiaCorda);
    const t1 = Math.min(1, tDoMaisProximo + meiaCorda);
    if (t0 > t1) {
      fechar();
      continue;
    }
    // Vértices originais são mantidos quando o segmento começa ou termina
    // dentro: preserva o traçado e emenda os pedaços sem erro de arredondamento.
    const pontaInicial = t0 === 0 ? inicio : plano.paraCoordenadas([px + t0 * dx, py + t0 * dy]);
    const pontaFinal = t1 === 1 ? fim : plano.paraCoordenadas([px + t1 * dx, py + t1 * dy]);
    if (atual !== null && t0 === 0) {
      atual.push(pontaFinal);
    } else {
      fechar();
      atual = [pontaInicial, pontaFinal];
    }
    if (t1 < 1) fechar();
  }
  fechar();
  return pedacos;
}
