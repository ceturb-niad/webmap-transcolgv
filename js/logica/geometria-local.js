// Plano local em metros em torno de um centro (design, decisão 1). Com raio de
// poucos quilômetros a aproximação equirretangular basta; o teste a compara com
// a distância esférica.
const RAIO_DA_TERRA_M = 6371008.8;
const GRAUS_PARA_RADIANOS = Math.PI / 180;

export function criarPlanoLocal([longitudeDoCentro, latitudeDoCentro]) {
  const metrosPorGrauDeLatitude = RAIO_DA_TERRA_M * GRAUS_PARA_RADIANOS;
  const metrosPorGrauDeLongitude =
    metrosPorGrauDeLatitude * Math.cos(latitudeDoCentro * GRAUS_PARA_RADIANOS);
  return {
    paraMetros([longitude, latitude]) {
      return [
        (longitude - longitudeDoCentro) * metrosPorGrauDeLongitude,
        (latitude - latitudeDoCentro) * metrosPorGrauDeLatitude,
      ];
    },
    paraCoordenadas([x, y]) {
      return [
        longitudeDoCentro + x / metrosPorGrauDeLongitude,
        latitudeDoCentro + y / metrosPorGrauDeLatitude,
      ];
    },
  };
}

export function pontoALeste(centro, distanciaEmMetros) {
  return criarPlanoLocal(centro).paraCoordenadas([distanciaEmMetros, 0]);
}

// Anel fechado (primeiro e último vértices iguais), como o GeoJSON pede.
export function poligonoDoCirculo(centro, raioEmMetros, lados) {
  const plano = criarPlanoLocal(centro);
  const anel = [];
  for (let i = 0; i < lados; i++) {
    const angulo = (2 * Math.PI * i) / lados;
    anel.push(
      plano.paraCoordenadas([raioEmMetros * Math.cos(angulo), raioEmMetros * Math.sin(angulo)]),
    );
  }
  anel.push(anel[0]);
  return anel;
}
