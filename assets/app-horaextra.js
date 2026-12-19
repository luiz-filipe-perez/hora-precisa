import { calcularHoraExtra } from './core/horaextra.js';
import { brl, val, $, linhas, ligar } from './ui.js';
import { principal, cartoes, barraFixa } from './resultado.js';

const barra = barraFixa();
const NOMES = { salario: 'salário', horas: 'horas extras', percentual: 'adicional (o mínimo é 50%)' };
const horasTexto = (h) => `${h.toLocaleString('pt-BR')} ${h === 1 ? 'hora extra' : 'horas extras'}`;

ligar($('form'), () => {
  const jornada = Number(val('jornada'));
  const r = calcularHoraExtra({ salario: val('salario'), horas: val('horas'), jornada, percentual: val('percentual') });
  if (r.vazio || r.invalidos.length) {
    const frase = r.vazio ? 'Digite o salário bruto do mês.'
      : `Confira o que foi digitado em: ${r.invalidos.map((i) => NOMES[i]).join(' e ')}. Use só números, como 3.000 ou 1,5.`;
    $('resultado').innerHTML = `<p class="${r.vazio ? 'nota' : 'aviso'}">${frase}</p>`;
    barra.esconder();
    return frase;
  }
  const percentual = r.percentual?.toLocaleString('pt-BR');
  const comparacao = r.antigo
    ? `<p class="nota">Com o divisor antigo (${r.antigo.divisor}), a hora extra seria ${brl(r.antigo.valorExtra)}${r.horas ? ` e o total ${brl(r.antigo.total)}, ${brl(r.diferenca)} a menos` : ''}.</p>`
    : jornada === 44 ? '<p class="nota">Este é o divisor antigo. Escolha 42 horas para ver o valor que vale hoje.</p>' : '';
  $('resultado').innerHTML = principal('Valor da hora extra', brl(r.valorExtra), `com ${percentual}%`)
    + cartoes([['Valor da hora', brl(r.valorHora), `salário ÷ ${r.divisor}`], [horasTexto(r.horas), brl(r.total), 'no mês, sem o reflexo no descanso']])
    + comparacao;
  $('conta-corpo').innerHTML = linhas([
    ['Salário bruto', brl(r.salario)],
    [`Valor da hora (÷ ${r.divisor})`, brl(r.valorHora)],
    [`Hora extra (+ ${percentual}%)`, brl(r.valorExtra)],
    [`Total de ${horasTexto(r.horas)}`, brl(r.total), 'total'],
    ['Salário mais horas extras', brl(r.salarioMaisExtras)],
    ...(r.antigo ? [[`Total com o divisor antigo (${r.antigo.divisor})`, brl(r.antigo.total)]] : []),
  ]);
  barra.mostrar('Valor da hora extra', brl(r.valorExtra));
  return `Valor da hora extra: ${brl(r.valorExtra)}. Total no mês: ${brl(r.total)}`;
});
