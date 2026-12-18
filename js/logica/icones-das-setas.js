export const NOME_DO_ICONE_DE_CONTORNO = 'seta-contorno';
export const PREFIXO_DO_ICONE = 'seta-';

export function nomeDoIcone(cor) {
  return `${PREFIXO_DO_ICONE}${cor}`;
}

// Uma entrada por cor distinta de `_cor`, na ordem em que aparece. O nome é o
// mesmo que a camada monta por expressão a partir de `_cor`.
export function iconesDasSetas(features) {
  const cores = [...new Set(features.map((feature) => feature.properties._cor))];
  return {
    contorno: NOME_DO_ICONE_DE_CONTORNO,
    porCor: cores.map((cor) => ({ cor, nome: nomeDoIcone(cor) })),
  };
}
