import { dasMei, situacaoMei } from './core/impostos.js';
import { MEI, SALARIO_MINIMO } from './core/tabelas.js';
import { montarLink } from './core/link-orcamento.js';
import { brl, num, val, $, linhas, ligar, formatarAoSair } from './ui.js';
import { principal, cartoes, barraFixa } from './resultado.js';
import { SITE } from './config.js';
import { faixaCgsn198 } from './core/passou-limite.js';

function atualizarRecibo() {
  const item = val('atividade') === 'comercio' ? 'Venda de mercadoria' : 'Serviço prestado';
  const valor = num('recibo-valor');
  $('p-link').href = montarLink(item, valor, 'recibo');
}
$('recibo-valor').addEventListener('input', atualizarRecibo);
formatarAoSair($('proximo'), atualizarRecibo);

const barra = barraFixa();
$('restantes').value = 12 - new Date().getMonth();
ligar($('form'), () => {
  const meses = Math.min(12, Math.max(1, Math.round(num('meses'))));
  const das = dasMei(val('atividade'));
  const s = situacaoMei(num('faturado'), meses);
  const restantes = Math.max(1, Math.round(num('restantes')));
  const c198 = faixaCgsn198(num('faturado'), 13 - meses);
  const msg = {
    dentro: `<p class="ok">Dentro do limite. Falta ${brl(s.falta)} para chegar ao teto${restantes ? `, uma média de ${brl(s.falta / restantes)} por mês nos ${restantes} meses que restam` : ''}.</p>`,
    ate20: `<p class="aviso">Você passou o limite em ${brl(s.excesso)} (${((s.excesso / s.limite) * 100).toFixed(1).replace('.', ',')}%), mas ficou até 20% acima. Continua MEI até o fim do ano e paga a diferença de imposto sobre o excedente (DAS complementar). Pela Resolução CGSN 198/2026, a partir de 1º de janeiro de 2027 continua automaticamente no MEI, se cumprir as demais condições. <a href="${SITE.base}/mei-passou-do-limite-2026/">Veja as faixas</a>.</p>`,
    acima20: `<p class="aviso">Você passou mais de 20% do limite. O desenquadramento vale desde 1º de janeiro (ou desde a abertura, no primeiro ano): os impostos são recalculados pelo Simples sobre todo o faturamento do período. ${c198.faixa === 'naoPode' ? 'Pela Resolução CGSN 198/2026, acima do teto novo não é possível optar pelo Simei em janeiro de 2027.' : 'Pela Resolução CGSN 198/2026, até o teto novo você pode pedir de novo a opção pelo Simei em janeiro de 2027.'} <a href="${SITE.base}/mei-passou-do-limite-2026/">Veja as faixas</a> e procure um contador.</p>`,
  }[s.faixa];
  $('resultado').innerHTML = principal('DAS mensal 2026', brl(das))
    + cartoes([['DAS no ano (12 guias)', brl(das * 12)], ['Limite de faturamento', brl(s.limite)]])
    + msg
    + (s.faixa === 'dentro' ? '' : `<p class="nota">O teto sobe para ${brl(MEI.limitesFuturos[2027])} em 2027 (LC 238/2026). A regra para quem passou do limite em 2026 está na Resolução CGSN 198/2026 (veja as faixas no aviso acima). Confirme o seu caso com um contador.</p>`);
  $('conta-corpo').innerHTML = linhas([
    [`INSS (5% do salário mínimo de ${brl(SALARIO_MINIMO)})`, brl(MEI.inss)],
    ['ICMS (comércio/indústria)', val('atividade') === 'servico' ? '—' : brl(MEI.icms)],
    ['ISS (serviços)', val('atividade') === 'comercio' ? '—' : brl(MEI.iss)],
    ['DAS mensal', brl(das), 'total'],
    [`Limite proporcional (R$ 6.750 × ${meses} ${meses === 1 ? 'mês' : 'meses'})`, brl(s.limite)],
    ['Limite com tolerância de 20%', brl(s.teto20)],
    ['Já faturado', brl(num('faturado'))],
    ['Falta para o limite', brl(s.falta)],
  ]);
  atualizarRecibo();
  barra.mostrar('DAS mensal', brl(das));
  return `DAS mensal: ${brl(das)}. ${s.faixa === 'dentro' ? `Faltam ${brl(s.falta)} para o limite` : `Você passou o limite em ${brl(s.excesso)}`}`;
});
