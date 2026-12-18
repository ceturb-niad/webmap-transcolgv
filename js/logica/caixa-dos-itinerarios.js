// Linhas da geometria como lista de linhas; outro tipo (ou nada) vira lista vazia.
function linhasDaGeometria(geometria) {
  if (geometria?.type === 'LineString') return [geometria.coordinates];
  if (geometria?.type === 'MultiLineString') return geometria.coordinates;
  return [];
}

// Caixa envolvente [[oeste, sul], [leste, norte]] das features que são linha,
// ou null se nenhuma tem posição. Geometria de outro tipo é ignorada.
export function caixaDosItinerarios(features) {
  let oeste = Infinity;
  let sul = Infinity;
  let leste = -Infinity;
  let norte = -Infinity;
  for (const feature of features) {
    for (const coordenadas of linhasDaGeometria(feature.geometry)) {
      for (const [longitude, latitude] of coordenadas) {
        oeste = Math.min(oeste, longitude);
        leste = Math.max(leste, longitude);
        sul = Math.min(sul, latitude);
        norte = Math.max(norte, latitude);
      }
    }
  }
  return Number.isFinite(oeste) ? [[oeste, sul], [leste, norte]] : null;
}
