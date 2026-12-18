// Texto da extensão no popup. Lógica pura, sem DOM.
// Abaixo do limiar arredonda com Math.round sobre o valor escalado: nos dados
// reais ele reproduz a regra do meio que sobe, ao contrário de toFixed(), que
// diverge em meios exatos por causa da representação binária. O toFixed() final
// só garante a casa decimal ("4,0") sobre um valor já arredondado.
export function formatarExtensao(valor, { limiarKm, casas, textos }) {
  const rotulo = textos.rotuloDaExtensao;
  if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0) {
    return `${rotulo}: ${textos.extensaoIndisponivel}`;
  }
  let numero;
  if (valor >= limiarKm) {
    numero = String(valor);
  } else {
    const escala = 10 ** casas;
    numero = (Math.round(valor * escala) / escala).toFixed(casas);
  }
  return `${rotulo}: ${numero.replace('.', textos.separadorDecimal)} ${textos.unidadeDaExtensao}`;
}
