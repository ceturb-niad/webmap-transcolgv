import { validarConfiguracao } from './validar-configuracao.js';
import { visibilidadeDasBases } from './alternar-base.js';

// Estilo só com as bases raster, sem glyphs nem camada de texto. As camadas de
// itinerário são adicionadas depois pelo mapa, acima destas.
export function montarEstilo(config) {
  validarConfiguracao(config);
  const visibilidade = visibilidadeDasBases(config.bases, config.baseInicial);
  return {
    version: 8,
    sources: Object.fromEntries(config.bases.map((base) => [
      base.id,
      {
        type: 'raster',
        tiles: [base.urlTiles],
        tileSize: base.tamanhoTile,
        maxzoom: base.zoomMaximo,
        attribution: base.atribuicao,
      },
    ])),
    layers: config.bases.map((base) => ({
      id: base.id,
      type: 'raster',
      source: base.id,
      layout: { visibility: visibilidade[base.id] },
    })),
  };
}
