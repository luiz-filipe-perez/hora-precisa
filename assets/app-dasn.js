import { somarDasn } from './core/dasn.js';
import { MEI_2026 } from './core/tabelas.js';
import { brl, val, $, linhas, ligar } from './ui.js';
import { principal, cartoes, barraFixa } from './resultado.js';

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const barra = barraFixa();

ligar($('form'), () => {
  const abertura = Number(val('abertura'));
  const r = somarDasn({ meses: MESES.map((_, i) => val(`m${i + 1}`)), comercio: val('parte-comercio'), abertura });
  const erro = r.invalidos.length
    ? `Confira o que foi digitado em: ${r.invalidos.map((i) => (i === 'comercio' ? 'parte de comércio' : MESES[i - 1])).join(', ')}. Use só números, sem sinal de menos.`
    : r.comercioMaior ? 'A parte de comércio está maior que o total dos meses. Confira os dois.' : '';
  if (r.vazio || erro) {
    const frase = erro || 'Digite o que recebeu em cada mês de 2026. Mês sem recebimento pode ficar em branco. Se não recebeu nada no ano, digite 0 em um mês.';
    $('resultado').innerHTML = `<p class="${erro ? 'aviso' : 'nota'}">${frase}</p>`;
    barra.esconder();
    return frase;
  }
  const msg = {
    dentro: `<p class="ok">A soma está dentro do limite${r.falta ? `: ficou ${brl(r.falta)} abaixo` : ', exatamente nele'}.</p>`,
    ate20: `<p class="aviso">A soma passou o limite em ${brl(r.excesso)}, sem ir além de 20%. Veja abaixo <a href="#passou-do-limite">o que fazer se passou do limite</a>.</p>`,
    acima20: `<p class="aviso">A soma passou o limite em ${brl(r.excesso)}, mais de 20% acima. Veja abaixo <a href="#passou-do-limite">o que fazer se passou do limite</a> e procure um contador.</p>`,
  }[r.faixa];
  $('resultado').innerHTML = principal('Receita bruta total em 2026', brl(r.total))
    + cartoes([['Comércio e indústria', brl(r.comercio)], ['Serviços', brl(r.servicos)]])
    + msg
    + (r.antesDaAbertura ? '<p class="aviso">Há valor em mês anterior ao da abertura que você escolheu. Confira.</p>' : '')
    + '<p class="nota">Isto é uma conta de apoio, não substitui a declaração.</p>';
  $('conta-corpo').innerHTML = linhas([
    ['Soma dos 12 meses', brl(r.total)],
    ['Parte de comércio, indústria, transporte entre cidades e refeições', brl(r.comercio)],
    ['Serviços (o total menos a parte acima)', brl(r.servicos)],
    [abertura > 1 ? `Limite proporcional (${brl(MEI_2026.limiteMensal)} × ${13 - abertura} ${13 - abertura === 1 ? 'mês' : 'meses'})` : 'Limite de 2026', brl(r.limite)],
    ['Limite mais 20%', brl(r.teto20)],
    ['Quanto passou do limite', brl(r.excesso), 'total'],
  ]);
  barra.mostrar('Total de 2026', brl(r.total));
  return `Total de 2026: ${brl(r.total)}. ${r.faixa === 'dentro' ? 'Dentro do limite' : `Passou o limite em ${brl(r.excesso)}`}`;
});
