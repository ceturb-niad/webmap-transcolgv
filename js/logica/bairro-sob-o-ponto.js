import { areaComOPonto } from './ponto-na-area.js';

// Só o bairro é clicável, e só quando o contorno de bairro está visível (zoom
// na faixa dele). Devolve a feição do bairro sob o ponto, ou null. O índice vem
// de `indexarAreas`; um índice ausente (arquivo que falhou) conta como vazio.
export function bairroSobOPonto({ ponto, zoom, zoomDosBairros, bairros }) {
  if (!bairros || zoom < zoomDosBairros) return null;
  return areaComOPonto(bairros, ponto);
}
