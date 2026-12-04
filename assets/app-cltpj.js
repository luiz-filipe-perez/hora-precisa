import { cltAnual, pjAnual, faturamentoEquivalente } from './core/cltpj.js';
import { montarLink } from './core/link-orcamento.js';
import { brl, num, val, $, linhas, ligar } from './ui.js';
import { principal, cartoes, barraFixa } from './resultado.js';

const barra = barraFixa();

ligar($('form'), () => {
  const regime = val('regime');
  $('campo-mei').hidden = regime !== 'mei';
  const clt = cltAnual({ salario: num('salario'), beneficios: num('beneficios'), dependentes: Math.round(num('dependentes')) });
  const meses = Math.min(12, Math.max(1, Math.round(num('meses'))));
  const custos = num('custos');
  const pj = pjAnual({ faturamentoMensal: num('faturamento'), mesesFaturados: meses, regime, custosMensais: custos, atividadeMei: val('atividade') });
  const out = $('resultado');
  if (pj.acimaDoSimples) {
    const texto = 'Faturamento acima de R$ 4,8 milhões por ano: fora do Simples.';
    out.innerHTML = `<p class="aviso">${texto}</p>`;
    $('proximo').hidden = true;
    barra.esconder();
    return texto;
  }
  const cltTotal = clt.total;
  const pjTotal = pj.liquido;
  const dif = pjTotal - cltTotal;
  const eq = faturamentoEquivalente({ clt, regime, mesesFaturados: meses, custosMensais: custos, atividadeMei: val('atividade') });
  const avisos = [];
  if (pj.meiEstoura) avisos.push('<p class="aviso">O faturamento anual passa de R$ 81.000: não cabe no MEI. Escolha o Simples.</p>');
  if (pj.anexo) avisos.push(`<p class="nota">Simples aplicado: Anexo ${pj.anexo}${pj.prolabore ? `, pró-labore de ${brl(pj.prolabore)} por mês` : ''}.</p>`);
  const quem = dif >= 0 ? 'PJ rende a mais' : 'CLT rende a mais';
  out.innerHTML = principal(quem, brl(Math.abs(dif)), 'por ano')
    + cartoes([
      ['CLT: valor por ano', brl(cltTotal), `${brl(cltTotal / 12)} por mês, contando FGTS e benefícios`],
      ['PJ: líquido por ano', brl(pjTotal), `${brl(pjTotal / 12)} por mês`],
    ])
    + avisos.join('')
    + (eq ? `<p class="ok">Para o PJ empatar com o CLT você precisaria faturar cerca de <strong>${brl(eq)}</strong> por mês (${meses} meses por ano).</p>` : '');
  $('conta-corpo').innerHTML = `
  <h3>CLT, passo a passo</h3>
  ${linhas([
    ['INSS do mês', brl(clt.inssMes)], ['IRRF do mês (com redução da Lei 15.270)', brl(clt.irMes)],
    ['Salário líquido mensal', brl(clt.liquidoMes)], ['13º líquido', brl(clt.liquido13)],
    ['1/3 de férias líquido', brl(clt.liquidoTerco)], ['Dinheiro no ano', brl(clt.dinheiro)],
    ['FGTS depositado no ano (8%)', brl(clt.fgts)], ['Benefícios no ano', brl(clt.beneficios)],
    ['Total CLT no ano', brl(clt.total), 'total'],
  ])}
  <h3>PJ, passo a passo</h3>
  ${linhas([
    [`Faturamento no ano (${meses} meses)`, brl(pj.A)],
    ['Impostos e contribuições', brl(pj.imposto)],
    ['Custos do PJ (contador etc.)', brl(custos * 12)],
    ['Líquido PJ no ano', brl(pjTotal), 'total'],
  ])}
  <p class="nota">O PJ não recebe 13º, férias remuneradas, FGTS nem multa de 40% na demissão: por isso o faturamento equivalente costuma ficar bem acima do salário CLT.</p>`;
  const mensal = num('faturamento');
  $('proximo').hidden = !(dif > 0 && mensal > 0 && !pj.meiEstoura);
  $('p-valor').textContent = brl(mensal);
  $('p-link').href = montarLink($('p-item').textContent, mensal);
  barra.mostrar(quem, brl(Math.abs(dif)));
  return `${quem}: ${brl(Math.abs(dif))} por ano${pj.meiEstoura ? '. O faturamento não cabe no MEI' : ''}`;
});
