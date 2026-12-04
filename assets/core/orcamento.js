const cent = (v) => Math.round(Math.max(0, v || 0) * 100);

export function totais(itens, desconto = 0) {
  const linhas = itens.map((i) => Math.round(Math.max(0, i.qtd || 0) * cent(i.valor)));
  const sub = linhas.reduce((a, b) => a + b, 0);
  const desc = Math.min(cent(desconto), sub); // desconto em reais, nunca maior que o subtotal
  return { linhas: linhas.map((c) => c / 100), subtotal: sub / 100, desconto: desc / 100, total: (sub - desc) / 100 };
}
