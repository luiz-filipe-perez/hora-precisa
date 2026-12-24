
export const ANO = 2026;

export const SALARIO_MINIMO_2026 = 1621.0;
export const SALARIO_MINIMO_2027 = 1743.0;

export const INSS_FAIXAS = [
  { ate: 1621.0, aliq: 0.075 },
  { ate: 2902.84, aliq: 0.09 },
  { ate: 4354.27, aliq: 0.12 },
  { ate: 8475.55, aliq: 0.14 },
];
export const INSS_TETO = 8475.55;

export const IR_FAIXAS = [
  { ate: 2428.8, aliq: 0, deduzir: 0 },
  { ate: 2826.65, aliq: 0.075, deduzir: 182.16 },
  { ate: 3751.05, aliq: 0.15, deduzir: 394.16 },
  { ate: 4664.68, aliq: 0.225, deduzir: 675.49 },
  { ate: Infinity, aliq: 0.275, deduzir: 908.73 },
];
export const IR_DESCONTO_SIMPLIFICADO = 607.2;
export const IR_DEDUCAO_DEPENDENTE = 189.59; // Receita Federal, por dependente/mês

export const IR_REDUCAO = { isento_ate: 5000.0, fim: 7350.0, a: 978.62, b: 0.133145 };

export const VIRADA_2027 = false;

export const SALARIO_MINIMO = VIRADA_2027 ? SALARIO_MINIMO_2027 : SALARIO_MINIMO_2026;
export const DECRETO_SALARIO_MINIMO = VIRADA_2027
  ? { ano: 2027, numero: 'Decreto 13.219/2026', url: 'https://www.in.gov.br/web/dou/-/decreto-n-13.219-de-23-de-dezembro-de-2026-752400372', fonte: 'Imprensa Nacional' }
  : { ano: 2026, numero: 'Decreto 12.797/2025', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12797.htm', fonte: 'Planalto' };

export const VALIDADE = {
  salarioMinimo: 2026,
  inss: 2026,
  irrf: 2026,
  mei: VIRADA_2027 ? 2027 : 2026, // DAS e teto
};
export function tabelasVencidas(hoje, validade = VALIDADE) {
  const ano = Number(new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(hoje));
  return Object.keys(validade).filter((t) => validade[t] < ano);
}

export const MEI_2026 = {
  limiteAnual: 81000.0, // LC 123/2006, art. 18-A (Planalto)
  limiteMensal: 6750.0, // 81.000 / 12, proporcional no ano de abertura
  limitesFuturos: { 2027: 110000.0, 2028: 140000.0 }, // LC 238/2026 (art. 3º condiciona à lei orçamentária)
  tolerancia: 0.2, // até 20% acima: paga DAS complementar; acima de 20%: desenquadramento retroativo
  inss: SALARIO_MINIMO_2026 * 0.05,
  icms: 1.0,
  iss: 5.0,
};
export const MEI_2027 = { ...MEI_2026, inss: SALARIO_MINIMO_2027 * 0.05, limiteAnual: 110000.0, limiteMensal: 9166.67, cbsIbs: 0.994 + 0.006 };
export const MEI = VIRADA_2027 ? MEI_2027 : MEI_2026;

export const SIMPLES_ANEXO_III_2026 = [
  { ate: 180000, aliq: 0.06, deduzir: 0 },
  { ate: 360000, aliq: 0.112, deduzir: 9360 },
  { ate: 720000, aliq: 0.135, deduzir: 17640 },
  { ate: 1800000, aliq: 0.16, deduzir: 35640 },
  { ate: 3600000, aliq: 0.21, deduzir: 125640 },
  { ate: 4800000, aliq: 0.33, deduzir: 648000 },
];
export const SIMPLES_ANEXO_V_2026 = [
  { ate: 180000, aliq: 0.155, deduzir: 0 },
  { ate: 360000, aliq: 0.18, deduzir: 4500 },
  { ate: 720000, aliq: 0.195, deduzir: 9900 },
  { ate: 1800000, aliq: 0.205, deduzir: 17100 },
  { ate: 3600000, aliq: 0.23, deduzir: 62100 },
  { ate: 4800000, aliq: 0.305, deduzir: 540000 },
];
const sexta = (tabela, aliq) => tabela.map((f, i) => (i === 5 ? { ...f, aliq } : f));
export const SIMPLES_ANEXO_III_2027 = sexta(SIMPLES_ANEXO_III_2026, 0.329);
export const SIMPLES_ANEXO_V_2027 = sexta(SIMPLES_ANEXO_V_2026, 0.304);
export const SIMPLES_ANEXO_III = VIRADA_2027 ? SIMPLES_ANEXO_III_2027 : SIMPLES_ANEXO_III_2026;
export const SIMPLES_ANEXO_V = VIRADA_2027 ? SIMPLES_ANEXO_V_2027 : SIMPLES_ANEXO_V_2026;
export const FATOR_R = 0.28;
export const INSS_PROLABORE = 0.11;
export const INSS_AUTONOMO = 0.2;
export const FGTS = 0.08;

export const DIVISORES = { 44: 220, 42: 210, 40: 200 };
export const JORNADAS = [
  { horas: 44, desde: null, ate: '15/12/2026' },
  { horas: 42, desde: '16/12/2026', ate: '15/12/2027' },
  { horas: 40, desde: '16/12/2027', ate: null },
];
export const JORNADA_ATUAL = 42;
export const ADICIONAL_MINIMO = 50;
