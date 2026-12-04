import { avos, ANO } from './core/decimo.js';
import { decimoTerceiro } from './core/clt.js';
import { brl, num, val, chk, $, linhas, ligar } from './ui.js';
import { principal, cartoes, barraFixa } from './resultado.js';

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const barra = barraFixa();

function semValor(texto) {
  $('resultado').innerHTML = `<p class="aviso">${texto}</p>`;
  $('conta-corpo').textContent = '';
  $('nota-13').hidden = true;
  barra.esconder();
  return texto;
}

ligar($('form'), () => {
  const admissao = val('admissao');
  const saida = val('saida');
  const saiu = saida !== '' && saida <= `${ANO}-12-31`;
  if (saiu && chk('justa')) return semValor('Na demissão por justa causa não há 13º proporcional (Lei 4.090/1962, art. 3º, e Decreto 57.155/1965, art. 7º).');
  if (admissao && saida && saida < admissao) return semValor('A data de saída está antes da data de entrada.');
  const faltas = MESES.map((_, i) => num(`f${i + 1}`));
  const a = avos({ admissao, saida, faltas });
  if (!a.avos) return semValor('Nenhum mês de 2026 chegou a 15 dias de trabalho: não há 13º proporcional.');
  const r = decimoTerceiro({ salario: num('salario'), medias: num('medias'), meses: a.avos, dependentes: Math.round(num('dependentes')), pensao: num('pensao') });
  if (!(r.total > 0)) return semValor('Informe um salário maior que zero.');
  const entrouEmDezembro = admissao >= `${ANO}-12-01`;
  const unico = saiu || entrouEmDezembro;
  const rotulo = saiu ? '13º na rescisão, líquido' : '13º proporcional, líquido';
  const meses = ['Meses que contam', `${a.avos}/12`, `${brl(r.total)} brutos`];
  $('resultado').innerHTML = principal(rotulo, brl(r.liquido)) + cartoes(unico
    ? [meses, saiu ? ['Quando', 'Na rescisão', 'junto das outras verbas'] : ['Quando', 'Até 18/12', 'pagamento único']]
    : [meses, ['1ª parcela', brl(r.primeira), 'até 30/11/2026'], ['2ª parcela líquida', brl(r.segunda), 'até 18/12/2026']]);
  const nota = saiu
    ? 'Se você já recebeu a 1ª parcela (nas férias, por exemplo), a empresa pode descontá-la deste valor.'
    : admissao > `${ANO}-01-01` && !entrouEmDezembro
      ? 'Como você entrou durante o ano, a empresa pode calcular a 1ª parcela só pelos meses já trabalhados: ela vem menor e a 2ª, maior. O total é o mesmo.'
      : '';
  $('nota-13').textContent = nota;
  $('nota-13').hidden = !nota;
  $('conta-corpo').innerHTML = linhas([
    ...a.meses.map((m) => [`${MESES[m.mes - 1]}: ${m.dias} ${m.dias === 1 ? 'dia' : 'dias'}${m.faltas ? ` (menos ${m.faltas} de falta)` : ''}`, m.conta ? '1/12' : 'não conta']),
    [`13º bruto (${a.avos}/12)`, brl(r.total), 'total'],
    ...(unico ? [] : [['1ª parcela (metade, sem descontos)', brl(r.primeira)]]),
    ['INSS sobre o 13º inteiro', '− ' + brl(r.inss)],
    ['Imposto de renda exclusivo na fonte', '− ' + brl(r.ir)],
    ...(r.pensao ? [['Pensão alimentícia', '− ' + brl(r.pensao)]] : []),
    unico ? [saiu ? 'Líquido na rescisão' : 'Líquido', brl(r.liquido), 'total'] : ['2ª parcela líquida', brl(r.segunda), 'total'],
  ]);
  barra.mostrar(rotulo, brl(r.liquido));
  return `${rotulo}: ${brl(r.liquido)}, ${a.avos} de 12 avos`;
});
