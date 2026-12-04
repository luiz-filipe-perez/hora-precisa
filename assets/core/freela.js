import * as T from './tabelas.js';
import { faturamentoParaLiquido, liquidoAnual } from './regimes.js';
import { r2 } from './impostos.js';

export function precoHora(e) {
  const d = {
    inclui13: true, semanasFerias: 4, semanasOutras: 2, horasFaturaveisSemana: 20, diasSemana: 5,
    horasProjeto: 40, folgaProjeto: 0.2, atividadeMei: 'servico', custosMensais: 0, ...e,
  };
  const passos = [];
  const meses = d.inclui13 ? 13 : 12;
  const alvo = d.rendaLiquida * meses;
  passos.push({ rotulo: `Renda líquida desejada no ano (${d.rendaLiquida.toLocaleString("pt-BR")} × ${meses})`, valor: alvo });
  const custosAnuais = d.custosMensais * 12;
  passos.push({ rotulo: 'Custos fixos no ano', valor: custosAnuais });
  const opts = { custosAnuais, atividadeMei: d.atividadeMei };
  const A = faturamentoParaLiquido(d.regime, alvo, opts);
  if (A === null) return { erro: 'acima_do_simples', passos };
  const reg = liquidoAnual(d.regime, A, opts);
  passos.push({ rotulo: 'Impostos e contribuições no ano', valor: r2(reg.imposto) });
  passos.push({ rotulo: 'Faturamento anual necessário', valor: A });
  const semanas = 52 - d.semanasFerias - d.semanasOutras;
  const horasAno = d.horasFaturaveisSemana * semanas;
  passos.push({ rotulo: `Horas faturáveis no ano (${d.horasFaturaveisSemana} h × ${semanas} semanas)`, valor: horasAno, unidade: 'h' });
  const hora = horasAno > 0 ? r2(A / horasAno) : null;
  const horasDia = d.horasFaturaveisSemana / d.diasSemana;
  const dia = hora === null ? null : r2(hora * horasDia);
  const projeto = hora === null ? null : r2(hora * d.horasProjeto * (1 + d.folgaProjeto));
  const avisos = [];
  if (d.regime === 'mei' && A > T.MEI.limiteAnual) avisos.push('mei_acima_do_limite');
  if (d.regime !== 'mei' && A / 12 > 0 && reg.anexo === 'V') avisos.push('anexo_v');
  return { hora, dia, projeto, faturamentoAnual: A, faturamentoMensal: r2(A / 12), regimeDetalhe: reg, passos, avisos, horasAno };
}
