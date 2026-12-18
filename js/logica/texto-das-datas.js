import { formatarData } from './formatar-data.js';
import { idadeRelativa } from './idade-relativa.js';

function linhaDaData(rotulo, dataIso, agora) {
  return `${rotulo}: ${formatarData(dataIso)} (${idadeRelativa(dataIso, agora)})`;
}

// Devolve as linhas do bloco: as duas datas ou, quando a carga sinalizou
// indisponibilidade, só o aviso. Não revalida o manifesto: isso é da carga.
export function textoDasDatas({ manifesto, datasIndisponiveis, agora, textos }) {
  if (datasIndisponiveis) {
    return [textos.datasIndisponiveis];
  }
  return [
    linhaDaData(textos.rotuloDadosAtualizadosEm, manifesto.dados_atualizados_em, agora),
    linhaDaData(textos.rotuloVerificadoEm, manifesto.verificado_em, agora),
  ];
}
