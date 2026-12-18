import { pontoNoPoligono } from './ponto-no-poligono.js';

// `pontoNoPoligono` cobre um anel só; aqui cada polígono é testado pelo anel
// externo (dentro) e pelos furos (fora). Os contornos do mapa são só linhas,
// então o clique no interior da área não pode vir do mapa renderizado.

function poligonosDa(geometria) {
  if (geometria?.type === 'Polygon') return [geometria.coordinates];
  if (geometria?.type === 'MultiPolygon') return geometria.coordinates;
  return [];
}

function caixaDos(poligonos) {
  let oeste = Infinity;
  let sul = Infinity;
  let leste = -Infinity;
  let norte = -Infinity;
  for (const [anelExterno] of poligonos) {
    for (const [longitude, latitude] of anelExterno) {
      oeste = Math.min(oeste, longitude);
      leste = Math.max(leste, longitude);
      sul = Math.min(sul, latitude);
      norte = Math.max(norte, latitude);
    }
  }
  return { oeste, sul, leste, norte };
}

// Calcula a caixa envolvente de cada feição uma vez. Feição sem polígono fica
// fora do índice.
export function indexarAreas(features) {
  const indice = [];
  for (const feature of features) {
    const poligonos = poligonosDa(feature.geometry).filter(([anelExterno]) => anelExterno?.length > 0);
    if (poligonos.length === 0) continue;
    indice.push({ feature, poligonos, caixa: caixaDos(poligonos) });
  }
  return indice;
}

function dentroDaCaixa([x, y], { oeste, sul, leste, norte }) {
  return x >= oeste && x <= leste && y >= sul && y <= norte;
}

function poligonoContem(ponto, [anelExterno, ...furos]) {
  return pontoNoPoligono(ponto, anelExterno) && !furos.some((furo) => pontoNoPoligono(ponto, furo));
}

// A primeira feição do índice que contém o ponto [longitude, latitude], ou null.
export function areaComOPonto(indice, ponto) {
  for (const { feature, poligonos, caixa } of indice) {
    if (!dentroDaCaixa(ponto, caixa)) continue;
    if (poligonos.some((poligono) => poligonoContem(ponto, poligono))) return feature;
  }
  return null;
}
