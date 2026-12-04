import * as T from './tabelas.js';
import { inssEmpregado, irrf, aliquotaEfetivaSimples, dasMei, r2 } from './impostos.js';

export function liquidoAnual(regime, A, { custosAnuais = 0, atividadeMei = 'servico' } = {}) {
  const mensal = A / 12;
  if (regime === 'mei') {
    const imposto = dasMei(atividadeMei) * 12;
    return { regime, A, imposto, liquido: A - imposto - custosAnuais, detalhe: { das: imposto } };
  }
  if (regime === 'pf') {
    const inss = Math.min(mensal * T.INSS_AUTONOMO, T.INSS_TETO * T.INSS_AUTONOMO);
    const ir = irrf(mensal, { inss });
    const imposto = (inss + ir) * 12;
    return { regime, A, imposto, liquido: A - imposto - custosAnuais, detalhe: { inss: inss * 12, irpf: ir * 12 } };
  }
  const candidatos = [];
  const tenta = (anexoForcado, prolabore) => {
    const folha = prolabore * 12;
    const fr = A > 0 ? folha / A : 0;
    const anexo = anexoForcado ?? (fr >= T.FATOR_R - 1e-9 ? 'III' : 'V');
    const ef = aliquotaEfetivaSimples(A, anexo);
    if (ef === null) return null;
    const das = A * ef;
    const inssPro = Math.min(prolabore, T.INSS_TETO) * T.INSS_PROLABORE;
    const irPro = irrf(prolabore, { inss: inssPro });
    const patronal = 0; // CPP já está no DAS nos Anexos III e V
    const imposto = das + 12 * (inssPro + irPro + patronal);
    return {
      regime, A, anexo, prolabore, fatorR: fr, aliquotaEfetiva: ef, imposto,
      liquido: A - imposto - custosAnuais,
      detalhe: { das, inssProlabore: inssPro * 12, irProlabore: irPro * 12, cppPatronal: patronal * 12 },
    };
  };
  const minimo = T.SALARIO_MINIMO;
  if (regime === 'simples_iii') candidatos.push(tenta('III', minimo));
  else if (regime === 'simples_v') candidatos.push(tenta('V', minimo));
  else {
    candidatos.push(tenta(null, minimo));
    candidatos.push(tenta(null, Math.max(minimo, T.FATOR_R * mensal))); // pró-labore de 28% para cair no Anexo III
  }
  const ok = candidatos.filter(Boolean);
  if (!ok.length) return { regime, A, acimaDoSimples: true, imposto: NaN, liquido: NaN, detalhe: {} };
  return ok.reduce((a, b) => (b.liquido > a.liquido ? b : a));
}

export function faturamentoParaLiquido(regime, alvo, opts = {}) {
  let lo = 0, hi = 4800000;
  const topo = liquidoAnual(regime, hi, opts);
  if (!(topo.liquido >= alvo)) return null;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const l = liquidoAnual(regime, mid, opts).liquido;
    if (l >= alvo) hi = mid; else lo = mid;
  }
  return r2(hi);
}
