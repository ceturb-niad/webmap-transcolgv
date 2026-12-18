// Avisa só quando o técnico pode notar a falta: base dos limites ativa. Quem
// chama guarda `jaAvisou`, para a mensagem sair uma vez por carregamento.
export function deveAvisarDaFalhaDosLimites({ falhou, idBaseAtiva, idBaseDosLimites, jaAvisou }) {
  return falhou && !jaAvisou && idBaseAtiva === idBaseDosLimites;
}
