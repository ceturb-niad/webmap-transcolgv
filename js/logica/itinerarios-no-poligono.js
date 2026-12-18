import { recortarNoPoligono } from './recorte-no-poligono.js';
import { caixaEnvolvente } from './geometria-do-poligono.js';

// Folga relativa na comparação das caixas, para o encosto não ser descartado
// por arredondamento antes de o recorte decidir.
const FOLGA_RELATIVA = 1e-9;

// Itinerários do escopo (de `prepararEscopo`) que tocam o polígono, com os
// pedaços recortados. A caixa envolvente do polígono poupa o recorte da
// maioria das features. `recortar` é injetável só para o teste provar isso.
// Independe da seleção da árvore: não recebe nem lê nada dela.
export function itinerariosNoPoligono(escopo, anel, recortar = recortarNoPoligono) {
  const [oeste, sul, leste, norte] = caixaEnvolvente(anel);
  const folgaLng = (leste - oeste) * FOLGA_RELATIVA;
  const folgaLat = (norte - sul) * FOLGA_RELATIVA;
  const achados = [];
  for (const { feature, linhas, caixa } of escopo) {
    if (
      caixa[2] < oeste - folgaLng ||
      caixa[0] > leste + folgaLng ||
      caixa[3] < sul - folgaLat ||
      caixa[1] > norte + folgaLat
    ) {
      continue;
    }
    const pedacos = linhas.flatMap((coordenadas) => recortar(coordenadas, anel));
    if (pedacos.length > 0) achados.push({ feature, pedacos });
  }
  return achados;
}
