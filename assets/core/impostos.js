import * as T from './tabelas.js';

const r2 = (x) => Math.round(Number((x * 100).toPrecision(12))) / 100;
export { r2 };

export function inssEmpregado(salario) {
  const base = Math.min(Math.max(salario, 0), T.INSS_TETO);
  let total = 0;
  let piso = 0;
  for (const f of T.INSS_FAIXAS) {
    if (base > piso) total += (Math.min(base, f.ate) - piso) * f.aliq;
    piso = f.ate;
  }
  return r2(total);
}

export function irTabela(base) {
  if (base <= 0) return 0;
  const f = T.IR_FAIXAS.find((x) => base <= x.ate);
  return Math.max(0, base * f.aliq - f.deduzir);
}

export function reducaoLei15270(rendimento) {
  const R = T.IR_REDUCAO;
  if (rendimento <= R.isento_ate) return Infinity; // zera o imposto
  if (rendimento > R.fim) return 0;
  return Math.max(0, R.a - R.b * rendimento);
}

export function irrf(rendimento, { inss = 0, dependentes = 0, pensao = 0 } = {}) {
  const legais = inss + dependentes * T.IR_DEDUCAO_DEPENDENTE + pensao;
  const deducao = Math.max(legais, T.IR_DESCONTO_SIMPLIFICADO);
  const imposto = irTabela(rendimento - deducao);
  const red = reducaoLei15270(rendimento);
  return r2(Math.max(0, imposto - (red === Infinity ? imposto : red)));
}

export function aliquotaEfetivaSimples(rbt12, anexo) {
  const tab = anexo === 'III' ? T.SIMPLES_ANEXO_III : T.SIMPLES_ANEXO_V;
  if (rbt12 <= 0) return tab[0].aliq;
  const f = tab.find((x) => rbt12 <= x.ate);
  if (!f) return null; // acima do sublimite/teto do Simples
  return (rbt12 * f.aliq - f.deduzir) / rbt12;
}

export function fatorR(folha12, rbt12) {
  return rbt12 > 0 ? folha12 / rbt12 : 0;
}

export function dasMei(atividade, mei = T.MEI) {
  const { inss, icms, iss, cbsIbs = 0 } = mei;
  const extra = atividade === 'comercio' ? icms : atividade === 'servico' ? iss : icms + iss;
  return r2(inss + cbsIbs + extra);
}

export function situacaoMei(faturado, meses = 12, mei = T.MEI) {
  const limite = meses >= 12 ? mei.limiteAnual : mei.limiteMensal * meses;
  const teto20 = limite * (1 + mei.tolerancia);
  const falta = Math.max(0, limite - faturado);
  let faixa = 'dentro';
  if (faturado > teto20) faixa = 'acima20';
  else if (faturado > limite) faixa = 'ate20';
  return { limite, teto20, falta, excesso: Math.max(0, faturado - limite), faixa };
}
