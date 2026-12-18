// Opacidades que o destaque do bairro impõe aos contornos normais e ao fundo.
// São constantes enquanto o destaque dura: valem em qualquer zoom (design da
// change duplo-clique-nos-limites, decisão 3).
export function pinturaDoDestaque({ destacado, fator, opacidadeDoFundo, base }) {
  if (!destacado) {
    return { fundo: 0, ...base };
  }
  return {
    fundo: opacidadeDoFundo,
    municipioClaro: base.municipioClaro * fator,
    municipioEscuro: base.municipioEscuro * fator,
    bairroClaro: base.bairroClaro * fator,
    bairroEscuro: base.bairroEscuro * fator,
  };
}
