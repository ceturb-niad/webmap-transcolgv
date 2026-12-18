// Os contornos aparecem só na base indicada pela configuração. Lança com base
// ativa vazia: devolver 'none' esconderia um erro de ligação.
export function visibilidadeDosLimites(idBaseAtiva, idBaseDosLimites) {
  if (typeof idBaseAtiva !== 'string' || idBaseAtiva === '') {
    throw new Error('A base ativa deve ser um id não vazio');
  }
  if (typeof idBaseDosLimites !== 'string' || idBaseDosLimites === '') {
    throw new Error('A base dos limites deve ser um id não vazio');
  }
  return idBaseAtiva === idBaseDosLimites ? 'visible' : 'none';
}
