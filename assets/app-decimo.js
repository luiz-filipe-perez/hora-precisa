import { decimoTerceiro } from './core/clt.js';
import { brl, num, $, linhas, ligar } from './ui.js';
import { principal, cartoes, barraFixa } from './resultado.js';

const barra = barraFixa();
ligar($('form'), () => {
  const r = decimoTerceiro({ salario: num('salario'), medias: num('medias'), meses: num('meses'), dependentes: Math.round(num('dependentes')), pensao: num('pensao') });
  $('resultado').innerHTML = principal('13º líquido', brl(r.liquido), `${r.meses}/12 avos`)
    + cartoes([['1ª parcela', brl(r.primeira), 'até 30/11/2026'], ['2ª parcela líquida', brl(r.segunda), 'até 18/12/2026 (o dia 20 é domingo)']]);
  $('conta-corpo').innerHTML = linhas([
    [`13º bruto (${r.meses}/12)`, brl(r.total)], ['1ª parcela (metade, sem descontos)', brl(r.primeira)],
    ['2ª parcela bruta', brl(r.segundaBruta)], ['INSS sobre o 13º inteiro', '− ' + brl(r.inss)],
    ['Imposto de renda exclusivo na fonte', '− ' + brl(r.ir)],
    ...(r.pensao ? [['Pensão alimentícia', '− ' + brl(r.pensao)]] : []),
    ['2ª parcela líquida', brl(r.segunda), 'total'],
  ]);
  barra.mostrar('13º líquido', brl(r.liquido));
  return `13º líquido: ${brl(r.liquido)}`;
});
