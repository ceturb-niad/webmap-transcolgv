// A biblioteca do mapa não emite erro quando o arquivo de glifos falha: desenha
// o texto com uma fonte do navegador (design da change nomes-no-mapa, decisão
// 4). Por isso a aplicação pede o arquivo por conta própria. `buscar` é
// injetado, como em carregar-limites.js, para o módulo ser testável sem rede.
// Nunca lança: devolve `{ falha: null }` ou `{ falha: { causa } }`.
//
// O endereço é montado por substituição de texto, sem codificar o nome da
// fonte, como a biblioteca faz, para os dois pedirem o mesmo endereço.
export async function verificarGlifos({ caminhoGlifos, fonte, faixa, buscar }) {
  const endereco = caminhoGlifos.replace('{fontstack}', fonte).replace('{range}', faixa);
  try {
    const resposta = await buscar(endereco);
    if (!resposta.ok) {
      throw new Error(`status ${resposta.status} em ${endereco}`);
    }
    return { falha: null };
  } catch (erro) {
    return { falha: { causa: String(erro?.message ?? erro) } };
  }
}
