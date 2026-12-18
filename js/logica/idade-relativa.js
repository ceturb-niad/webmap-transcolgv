const SEGUNDO = 1000;
const MINUTO = 60 * SEGUNDO;
const HORA = 60 * MINUTO;
const DIA = 24 * HORA;

// `agora` entra como parâmetro para o cálculo ser testável sem relógio real.
// Diferença negativa (relógio do cliente atrasado) cai na faixa de menos de
// 1 min; N é sempre arredondado para baixo.
export function idadeRelativa(dataIso, agora) {
  const diferenca = agora.getTime() - new Date(dataIso).getTime();
  if (diferenca < MINUTO) return 'há menos de 1 min';
  if (diferenca < HORA) return `há ${Math.floor(diferenca / MINUTO)} min`;
  if (diferenca < 48 * HORA) return `há ${Math.floor(diferenca / HORA)} h`;
  return `há ${Math.floor(diferenca / DIA)} dias`;
}
