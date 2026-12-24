import { MEI_2026, MEI_2027 } from './tabelas.js';

const centavos = (v) => Math.round(v * 100) / 100;

export function faixaCgsn198(faturado, abertura = 1) {
  const meses = 13 - abertura;
  const cheio = meses >= 12;
  const limite = cheio ? MEI_2026.limiteAnual : centavos(MEI_2026.limiteMensal * meses);
  const ate20 = centavos(limite * (1 + MEI_2026.tolerancia));
  const teto2027 = cheio ? MEI_2027.limiteAnual : centavos(MEI_2027.limiteMensal * meses);
  let faixa = 'dentro';
  if (faturado > teto2027) faixa = 'naoPode';
  else if (faturado > ate20) faixa = 'novoPedido';
  else if (faturado > limite) faixa = 'continua';
  return { meses, limite, ate20, teto2027, excesso: centavos(Math.max(0, faturado - limite)), faixa };
}
