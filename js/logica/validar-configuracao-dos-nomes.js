function textoNaoVazio(valor) {
  return typeof valor === 'string' && valor.trim() !== '';
}

function numeroFinito(valor) {
  return typeof valor === 'number' && Number.isFinite(valor);
}

function objeto(valor) {
  return typeof valor === 'object' && valor !== null;
}

// Caminho relativo: o site é servido sob um subcaminho, e a barra inicial o
// faria apontar para a raiz do domínio. A biblioteca só aceita a URL dos
// glifos com os dois tokens, então a falta de um deles é recusada aqui.
function problemasDoCaminhoDosGlifos(valor) {
  if (!textoNaoVazio(valor)) {
    return ['limites.nomes.caminhoGlifos deve ser um texto não vazio'];
  }
  const problemas = [];
  if (valor.startsWith('/')) {
    problemas.push('limites.nomes.caminhoGlifos deve ser relativo, sem barra inicial');
  }
  for (const token of ['{fontstack}', '{range}']) {
    if (!valor.includes(token)) {
      problemas.push(`limites.nomes.caminhoGlifos deve conter ${token}`);
    }
  }
  return problemas;
}

function problemasDoHalo(halo) {
  if (!objeto(halo)) {
    return ['limites.nomes.halo ausente'];
  }
  const problemas = [];
  if (!textoNaoVazio(halo.cor)) {
    problemas.push('limites.nomes.halo.cor deve ser um texto não vazio');
  }
  if (!numeroFinito(halo.largura)) {
    problemas.push('limites.nomes.halo.largura deve ser um número');
  }
  return problemas;
}

function problemasDaCamada(nome, camada, camposNumericos) {
  const rotulo = `limites.nomes.${nome}`;
  if (!objeto(camada)) {
    return [`${rotulo} ausente`];
  }
  const problemas = [];
  for (const campo of camposNumericos) {
    if (!numeroFinito(camada[campo])) {
      problemas.push(`${rotulo}.${campo} deve ser um número`);
    }
  }
  if (typeof camada.podeOmitir !== 'boolean') {
    problemas.push(`${rotulo}.podeOmitir deve ser verdadeiro ou falso`);
  }
  return problemas;
}

// Lança Error listando todos os problemas; não devolve nada se válida.
export function validarConfiguracaoDosNomes(nomes) {
  if (!objeto(nomes)) {
    throw new Error('Configuração dos nomes ausente (limites.nomes)');
  }
  const problemas = [
    ...problemasDoCaminhoDosGlifos(nomes.caminhoGlifos),
    ...(textoNaoVazio(nomes.fonte) ? [] : ['limites.nomes.fonte deve ser um texto não vazio']),
    ...(textoNaoVazio(nomes.faixaVerificada)
      ? []
      : ['limites.nomes.faixaVerificada deve ser um texto não vazio']),
    ...(textoNaoVazio(nomes.corDoTexto)
      ? []
      : ['limites.nomes.corDoTexto deve ser um texto não vazio']),
    ...problemasDoHalo(nomes.halo),
    ...problemasDaCamada('municipio', nomes.municipio, ['zoomInicial', 'zoomFinal', 'tamanho']),
    ...problemasDaCamada('bairro', nomes.bairro, ['zoomInicial', 'tamanho']),
  ];
  if (problemas.length > 0) {
    throw new Error(`Configuração dos nomes inválida: ${problemas.join('; ')}`);
  }
}
