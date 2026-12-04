import { ferias } from './core/clt.js';
import { brl, num, chk, $, linhas, ligar } from './ui.js';
import { principal, cartoes, barraFixa } from './resultado.js';

const barra = barraFixa();
ligar($('form'), () => {
  const abono = chk('abono');
  const r = ferias({ salario: num('salario'), medias: num('medias'), dias: num('dias'), abono, adiantar13: chk('adiantar13'), dependentes: Math.round(num('dependentes')), pensao: num('pensao') });
  const ajuste = r.dias !== num('dias') ? `<p class="aviso">Conta feita com ${r.dias} dias de descanso: o mínimo é 5 e o máximo é ${abono ? 20 : 30}.</p>` : '';
  $('dias-d').hidden = r.dias >= 14;
  $('resultado').innerHTML = principal('Líquido a receber', brl(r.liquido))
    + cartoes([['Férias + 1/3 (bruto)', brl(r.valor + r.terco), `${r.dias} dias de descanso`], ['INSS e imposto de renda', brl(r.inss + r.ir)]])
    + ajuste;
  $('conta-corpo').innerHTML = linhas([
    [`Férias (${r.dias} dias)`, brl(r.valor)], ['1/3 sobre as férias', brl(r.terco)],
    ...(r.abono ? [['1/3 sobre o abono (entra no INSS e no IR)', brl(r.tercoAbono)]] : []),
    [r.abono ? 'INSS sobre férias + 1/3 + 1/3 do abono' : 'INSS sobre férias + 1/3', '− ' + brl(r.inss)],
    [r.abono ? 'Imposto de renda sobre férias + 1/3 + 1/3 do abono' : 'Imposto de renda sobre férias + 1/3', '− ' + brl(r.ir)],
    ...(r.pensao ? [['Pensão alimentícia', '− ' + brl(r.pensao)]] : []),
    ...(r.abono ? [['Abono pecuniário (10 dias, sem descontos)', brl(r.abono)]] : []),
    ...(r.adiantamento13 ? [['1ª parcela do 13º (sem descontos)', brl(r.adiantamento13)]] : []),
    ['Líquido a receber', brl(r.liquido), 'total'],
  ]);
  barra.mostrar('Férias, líquido a receber', brl(r.liquido));
  return `Líquido das férias: ${brl(r.liquido)}, ${r.dias} dias de descanso`;
});
