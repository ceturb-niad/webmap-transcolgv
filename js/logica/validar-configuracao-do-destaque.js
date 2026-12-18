function textoNaoVazio(valor) {
  return typeof valor === 'string' && valor.trim() !== '';
}

function numeroFinito(valor) {
  return typeof valor === 'number' && Number.isFinite(valor);
}

function fracao(valor) {
  return numeroFinito(valor) && valor >= 0 && valor <= 1;
}

function objeto(valor) {
  return typeof valor === 'object' && valor !== null;
}

function problemasDoBloco(nome, bloco, verificacoes) {
  const rotulo = `destaque.${nome}`;
  if (!objeto(bloco)) return [`${rotulo} ausente`];
  const problemas = [];
  for (const [campo, valido, esperado] of verificacoes) {
    if (!valido(bloco[campo])) problemas.push(`${rotulo}.${campo} deve ser ${esperado}`);
  }
  return problemas;
}

const cor = ['cor', textoNaoVazio, 'um texto não vazio'];
const opacidade = ['opacidade', fracao, 'um número de 0 a 1'];
const positivo = (campo) => [campo, (v) => numeroFinito(v) && v > 0, 'um número maior que zero'];
const numero = (campo) => [campo, numeroFinito, 'um número'];
const listaDeNumeros = [
  'tracejado',
  (v) => Array.isArray(v) && v.length > 0 && v.every(numeroFinito),
  'uma lista não vazia de números',
];

// Lança Error listando todos os problemas; não devolve nada se válida.
export function validarConfiguracaoDoDestaque(destaque) {
  if (!objeto(destaque)) {
    throw new Error('Configuração do destaque ausente (destaque)');
  }
  const problemas = [
    ...problemasDoBloco('linha', destaque.linha, [cor, positivo('espessura'), opacidade, listaDeNumeros]),
    ...problemasDoBloco('contornoEscuro', destaque.contornoEscuro, [cor, positivo('acrescimo'), opacidade]),
    ...problemasDoBloco('fundo', destaque.fundo, [cor, opacidade]),
    ...problemasDoBloco('atenuacao', destaque.atenuacao, [['fator', fracao, 'um número de 0 a 1']]),
    ...problemasDoBloco('enquadramento', destaque.enquadramento, [
      numero('zoomMaximo'),
      numero('margemPx'),
      numero('duracaoMs'),
    ]),
  ];
  if (problemas.length > 0) {
    throw new Error(`Configuração do destaque inválida: ${problemas.join('; ')}`);
  }
}
