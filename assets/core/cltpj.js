import * as T from './tabelas.js';
import { inssEmpregado, irrf, r2, dasMei } from './impostos.js';
import { liquidoAnual, faturamentoParaLiquido } from './regimes.js';

export function cltAnual({ salario, beneficios = 0, dependentes = 0 }) {
  const inssM = inssEmpregado(salario);
  const irM = irrf(salario, { inss: inssM, dependentes });
  const liquidoMes = salario - inssM - irM;
  const inss13 = inssEmpregado(salario);
  const ir13 = irrf(salario, { inss: inss13, dependentes });
  const liquido13 = salario - inss13 - ir13;
  const terco = salario / 3;
  const inssF = inssEmpregado(salario + terco);
  const irF = irrf(salario + terco, { inss: inssF, dependentes });
  const liquidoTerco = terco - (inssF - inssM) - (irF - irM);
  const fgts = (salario * 13 + terco) * T.FGTS;
  const dinheiro = liquidoMes * 12 + liquido13 + liquidoTerco;
  return {
    inssMes: inssM, irMes: irM, liquidoMes: r2(liquidoMes), liquido13: r2(liquido13), liquidoTerco: r2(liquidoTerco),
    fgts: r2(fgts), beneficios: r2(beneficios * 12), dinheiro: r2(dinheiro),
    total: r2(dinheiro + fgts + beneficios * 12),
  };
}

export function pjAnual({ faturamentoMensal, mesesFaturados = 11, regime, custosMensais = 0, atividadeMei = 'servico' }) {
  const A = faturamentoMensal * mesesFaturados;
  const r = liquidoAnual(regime, A, { custosAnuais: custosMensais * 12, atividadeMei });
  return { ...r, liquido: r2(r.liquido), A: r2(A), meiEstoura: regime === 'mei' && A > T.MEI.limiteAnual };
}

export function faturamentoEquivalente({ clt, regime, mesesFaturados = 11, custosMensais = 0, atividadeMei = 'servico' }) {
  const A = faturamentoParaLiquido(regime, clt.total, { custosAnuais: custosMensais * 12, atividadeMei });
  return A === null ? null : r2(A / mesesFaturados);
}
