import { areaAssinada } from './geometria-do-poligono.js';
import { ladoNovoCruza, fechamentoCruza, contornoSeCruza } from './cruzamento-de-lados.js';

// O que o editor faz com cada ação (design, decisão 4). O mínimo de vértices e
// o épsilon vêm da configuração, por argumento.
const ACEITO = { resultado: 'aceito' };
const recusado = (motivo) => ({ resultado: 'recusado', motivo });

function distancia(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

// Contorno fechado que o editor aceita: sem lado cruzado e com área.
function contornoInvalido(vertices) {
  return areaAssinada(vertices) === 0 || contornoSeCruza(vertices);
}

export function validarMarcar(vertices, novo, { epsilon }) {
  const ultimo = vertices[vertices.length - 1];
  if (ultimo && distancia(ultimo, novo) < epsilon) return recusado('marcar');
  if (ladoNovoCruza(vertices, novo)) return recusado('marcar');
  return ACEITO;
}

export function validarFechar(vertices, { minimo, epsilon }) {
  if (vertices.length < minimo) return recusado('fechar');
  if (distancia(vertices[vertices.length - 1], vertices[0]) < epsilon) return recusado('fechar');
  if (areaAssinada(vertices) === 0 || fechamentoCruza(vertices)) return recusado('fechar');
  return ACEITO;
}

export function validarMover(vertices, indice, destino, { epsilon }) {
  const n = vertices.length;
  if (
    distancia(vertices[(indice + n - 1) % n], destino) < epsilon ||
    distancia(vertices[(indice + 1) % n], destino) < epsilon
  ) {
    return recusado('mover');
  }
  const novo = vertices.map((v, i) => (i === indice ? destino : v));
  return contornoInvalido(novo) ? recusado('mover') : ACEITO;
}

// O vértice novo entra depois do vértice `indiceDoLado` (o último índice é o
// lado de fechamento).
export function validarIncluir(vertices, indiceDoLado, posicao, { epsilon }) {
  const n = vertices.length;
  if (
    distancia(vertices[indiceDoLado], posicao) < epsilon ||
    distancia(vertices[(indiceDoLado + 1) % n], posicao) < epsilon
  ) {
    return recusado('incluir');
  }
  const novo = [...vertices.slice(0, indiceDoLado + 1), posicao, ...vertices.slice(indiceDoLado + 1)];
  return contornoInvalido(novo) ? recusado('incluir') : ACEITO;
}

// Abaixo do mínimo não é recusa: equivale a refazer o polígono.
export function validarExcluir(vertices, indice, { minimo }) {
  if (vertices.length - 1 < minimo) return { resultado: 'refazer' };
  const novo = vertices.filter((_, i) => i !== indice);
  return contornoInvalido(novo) ? recusado('excluir') : ACEITO;
}
