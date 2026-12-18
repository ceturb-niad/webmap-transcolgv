// O MapLibre dispara um evento `error` por tile que falha, com `sourceId` igual
// ao id da base (design, decisão 11). Devolve o nome da base na primeira falha
// dela e null nas seguintes e em erros de outras fontes, para a tela mostrar
// uma mensagem por base.
export function criarDetectorDeFalhaDeTiles(bases) {
  const nomes = new Map(bases.map((base) => [base.id, base.nome]));
  const jaAvisadas = new Set();
  return (evento) => {
    const id = evento?.sourceId;
    if (!nomes.has(id) || jaAvisadas.has(id)) {
      return null;
    }
    jaAvisadas.add(id);
    return nomes.get(id);
  };
}
