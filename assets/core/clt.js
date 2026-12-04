import { inssEmpregado, irrf, r2 } from './impostos.js';
import * as T from './tabelas.js';

const pos = (v) => Math.max(0, v || 0);

function descontos(bruto, { dependentes = 0, pensao = 0 } = {}) {
  const inss = inssEmpregado(bruto);
  const ir = irrf(bruto, { inss, dependentes: pos(dependentes), pensao: pos(pensao) });
  const legais = inss + pos(dependentes) * T.IR_DEDUCAO_DEPENDENTE + pos(pensao);
  return { inss, ir, deducao: r2(Math.max(legais, T.IR_DESCONTO_SIMPLIFICADO)), simplificado: legais < T.IR_DESCONTO_SIMPLIFICADO };
}

export function salarioLiquido({ salario, dependentes = 0, pensao = 0, outros = 0 }) {
  const bruto = pos(salario);
  const d = descontos(bruto, { dependentes, pensao });
  return { bruto, ...d, pensao: pos(pensao), outros: pos(outros), liquido: r2(bruto - d.inss - d.ir - pos(pensao) - pos(outros)) };
}

export function ferias({ salario, medias = 0, dias = 30, abono = false, adiantar13 = false, dependentes = 0, pensao = 0 }) {
  const rem = pos(salario) + pos(medias);
  const gozo = Math.min(abono ? 20 : 30, Math.max(5, Math.round(dias)));
  const valor = r2((rem / 30) * gozo);
  const terco = r2(valor / 3);
  const valorAbono = abono ? r2((rem / 30) * 10) : 0;
  const tercoAbono = r2(valorAbono / 3);
  const tributavel = r2(valor + terco + tercoAbono);
  const adiantamento13 = adiantar13 ? r2(pos(salario) / 2) : 0;
  const d = descontos(tributavel, { dependentes, pensao });
  const liquido = r2(tributavel - d.inss - d.ir - pos(pensao) + valorAbono + adiantamento13);
  return { dias: gozo, valor, terco, tributavel, abono: valorAbono, tercoAbono, adiantamento13, ...d, pensao: pos(pensao), liquido };
}

export function decimoTerceiro({ salario, medias = 0, meses = 12, dependentes = 0, pensao = 0 }) {
  const n = Math.min(12, Math.max(0, Math.round(meses)));
  const total = r2(((pos(salario) + pos(medias)) * n) / 12);
  const primeira = r2(total / 2);
  const d = descontos(total, { dependentes, pensao });
  const segunda = r2(total - primeira - d.inss - d.ir - pos(pensao));
  return { meses: n, total, primeira, segundaBruta: r2(total - primeira), ...d, pensao: pos(pensao), segunda, liquido: r2(primeira + segunda) };
}
