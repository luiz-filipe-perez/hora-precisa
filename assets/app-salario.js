import { salarioLiquido } from './core/clt.js';
import { brl, pct, num, $, linhas, ligar } from './ui.js';
import { principal, cartoes, barraFixa } from './resultado.js';

const barra = barraFixa();
ligar($('form'), () => {
  const r = salarioLiquido({ salario: num('salario'), dependentes: Math.round(num('dependentes')), pensao: num('pensao'), outros: num('outros') });
  const total = r.bruto - r.liquido;
  $('resultado').innerHTML = principal('Salário líquido', brl(r.liquido), 'por mês')
    + cartoes([['Salário bruto', brl(r.bruto)], ['Total de descontos', brl(total), `${pct(r.bruto ? total / r.bruto : 0)} do bruto`]]);
  $('conta-corpo').innerHTML = linhas([
    ['Salário bruto', brl(r.bruto)], ['INSS (por faixas)', '− ' + brl(r.inss)],
    [`Dedução usada no imposto (${r.simplificado ? 'desconto simplificado' : 'INSS, dependentes e pensão'})`, brl(r.deducao)],
    ['Imposto de renda (já com a Lei 15.270)', '− ' + brl(r.ir)],
    ...(r.pensao ? [['Pensão alimentícia', '− ' + brl(r.pensao)]] : []),
    ...(r.outros ? [['Outros descontos', '− ' + brl(r.outros)]] : []),
    ['Salário líquido', brl(r.liquido), 'total'],
  ]);
  barra.mostrar('Salário líquido', brl(r.liquido));
  return `Salário líquido: ${brl(r.liquido)}`;
});
