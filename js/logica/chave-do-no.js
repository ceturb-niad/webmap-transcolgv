import { grupoNormalizado } from './chave-do-par.js';

// O caminho vai como lista de níveis nomeados: "Troncais" como grupo e como
// subgrupo geram chaves diferentes, e a ausência de subgrupo não deixa nível.
function caminhoDoNo({ grupo, subgrupo, linha }) {
  const caminho = [['grupo', grupoNormalizado(grupo)]];
  if (subgrupo != null) {
    caminho.push(['subgrupo', subgrupo]);
  }
  if (linha != null) {
    caminho.push(['linha', linha]);
  }
  return caminho;
}

export function chaveDoNo(partes) {
  return JSON.stringify(caminhoDoNo(partes));
}
