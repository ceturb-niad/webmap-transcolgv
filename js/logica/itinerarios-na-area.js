import { criarPlanoLocal } from './geometria-local.js';
import { recortarNoCirculo } from './recorte-no-circulo.js';

// Folga relativa na comparação das caixas, para a tangente não ser descartada
// por arredondamento antes de o recorte decidir.
const FOLGA_RELATIVA = 1e-9;

// Linhas da geometria como lista de linhas; outro tipo (ou nada) vira null.
function linhasDaGeometria(geometria) {
  if (geometria?.type === 'LineString') return [geometria.coordinates];
  if (geometria?.type === 'MultiLineString') return geometria.coordinates;
  return null;
}

function caixaDas(linhas) {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;
  for (const coordenadas of linhas) {
    for (const [longitude, latitude] of coordenadas) {
      if (longitude < minLng) minLng = longitude;
      if (longitude > maxLng) maxLng = longitude;
      if (latitude < minLat) minLat = latitude;
      if (latitude > maxLat) maxLat = latitude;
    }
  }
  return [minLng, minLat, maxLng, maxLat];
}

// Escopo da busca (spec, "Escopo da busca"): tira os grupos excluídos e o que
// não é linha, e calcula a caixa envolvente de cada feature. Feito uma vez, na
// ativação; a busca a cada movimento só consulta o resultado (design, decisão 3).
// Independe da seleção da árvore: não recebe nem lê nada dela.
export function prepararEscopo(features, gruposExcluidos) {
  const escopo = [];
  for (const feature of features) {
    const grupo = feature.properties?.grupo;
    if (grupo != null && gruposExcluidos.includes(grupo)) continue;
    const linhas = linhasDaGeometria(feature.geometry);
    if (linhas === null) continue;
    const caixa = caixaDas(linhas);
    if (!caixa.every(Number.isFinite)) continue;
    escopo.push({ feature, linhas, caixa });
  }
  return escopo;
}

// `recortar` é injetável só para o teste provar que a caixa poupa o recorte.
export function buscarNaArea(escopo, centro, raioEmMetros, recortar = recortarNoCirculo) {
  const plano = criarPlanoLocal(centro);
  const [leste, norte] = plano.paraCoordenadas([raioEmMetros, raioEmMetros]);
  const folgaLng = (leste - centro[0]) * FOLGA_RELATIVA;
  const folgaLat = (norte - centro[1]) * FOLGA_RELATIVA;
  const minLng = centro[0] - (leste - centro[0]) - folgaLng;
  const maxLng = leste + folgaLng;
  const minLat = centro[1] - (norte - centro[1]) - folgaLat;
  const maxLat = norte + folgaLat;
  const achados = [];
  for (const { feature, linhas, caixa } of escopo) {
    if (caixa[2] < minLng || caixa[0] > maxLng || caixa[3] < minLat || caixa[1] > maxLat) {
      continue;
    }
    const pedacos = linhas.flatMap((coordenadas) => recortar(coordenadas, centro, raioEmMetros));
    if (pedacos.length > 0) achados.push({ feature, pedacos });
  }
  return achados;
}
