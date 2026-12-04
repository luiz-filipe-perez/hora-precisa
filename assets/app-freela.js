import { precoHora } from './core/freela.js';
import { montarLink } from './core/link-orcamento.js';
import { formatarDinheiro } from './core/numero.js';
import { brl, pct, num, val, chk, $, linhas, ligar } from './ui.js';

const NOMES = { mei: 'MEI', simples_fator_r: 'Simples Nacional (melhor entre Anexo III pelo fator R e Anexo V)', simples_iii: 'Simples Nacional, Anexo III', simples_v: 'Simples Nacional, Anexo V', pf: 'Pessoa física (carnê-leão + INSS de autônomo)' };

const q = new URLSearchParams(location.search);
if (/^\d{1,9}(\.\d{1,2})?$/.test(q.get('renda') || '')) $('renda').value = formatarDinheiro(q.get('renda'));
if (/^\d{1,3}(\.\d{1,2})?$/.test(q.get('horas') || '')) $('horas').value = q.get('horas');

const proximo = $('proximo');
const barra = $('barra');
let pedido = 0;
function conferirBarra() {
  pedido = 0;
  const alvo = $('valor-hora');
  barra.classList.toggle('visivel', !!alvo && alvo.getBoundingClientRect().bottom < 0);
}

function semResultado() {
  proximo.hidden = true;
  barra.hidden = true;
  $('conta-corpo').textContent = '';
}

ligar($('form'), () => {
  const regime = val('regime');
  $('campo-mei').hidden = regime !== 'mei';
  const r = precoHora({
    rendaLiquida: num('renda'), custosMensais: num('custos'), regime, inclui13: chk('d13'),
    semanasFerias: num('ferias'), semanasOutras: num('outras'), horasFaturaveisSemana: num('horas'),
    diasSemana: Math.max(1, num('dias')), horasProjeto: num('projeto'), folgaProjeto: num('folga') / 100,
    atividadeMei: val('atividade'),
  });
  const out = $('resultado');
  const aviso = (texto) => { out.innerHTML = `<p class="aviso">${texto}</p>`; semResultado(); return texto; };
  if (r.erro) return aviso('Com esse valor o faturamento passa de R$ 4,8 milhões por ano, fora do Simples Nacional. Reduza a renda desejada.');
  const d = r.regimeDetalhe;
  const avisos = [];
  if (r.avisos.includes('mei_acima_do_limite')) avisos.push(`<p class="aviso">Esse faturamento (${brl(r.faturamentoAnual)}) passa do limite do MEI (R$ 81.000 por ano). Escolha outro regime ou reduza a meta.</p>`);
  if (r.avisos.includes('anexo_v')) avisos.push('<p class="aviso">Neste cenário o Anexo V é o mais barato. Se o fator R (folha ÷ faturamento) chegar a 28%, você entra no Anexo III; o cálculo já testou essa opção.</p>');
  if (!r.hora) return aviso('Informe horas faturáveis maiores que zero.');
  const imp = [];
  if (d.anexo) imp.push(['Regime aplicado', `Anexo ${d.anexo}, alíquota efetiva ${pct(d.aliquotaEfetiva)}, fator R ${pct(d.fatorR, 1)}`]);
  const horasProj = num('projeto');
  out.innerHTML = `
  <div class="valor-grande" id="valor-hora"><span>Preço mínimo da hora</span><strong>${brl(r.hora)}</strong></div>
  <div class="cartoes">
    <div class="cartao"><span>Preço do dia</span><strong>${brl(r.dia)}</strong></div>
    <div class="cartao"><span>Projeto de ${horasProj.toLocaleString('pt-BR')} h (+${num('folga')}% de folga)</span><strong>${brl(r.projeto)}</strong></div>
  </div>
  ${avisos.join('')}`;
  $('conta-corpo').innerHTML = `${linhas([
    ...r.passos.map((p) => [p.rotulo, p.unidade ? p.valor.toLocaleString('pt-BR') + ' h' : brl(p.valor)]),
    ...imp.map((x) => [x[0], x[1]]),
    ['Faturamento por mês, em média', brl(r.faturamentoMensal)],
    ['Preço mínimo da hora = faturamento anual ÷ horas faturáveis', brl(r.hora), 'total'],
  ])}
  <p class="nota">Regime considerado: ${NOMES[regime]}. Abaixo desse preço você não chega à renda desejada; cobrar acima dá margem para imprevistos e meses fracos.</p>`;
  const item = horasProj > 0 && r.projeto > 0 ? [`Projeto de ${horasProj.toLocaleString('pt-BR')} h`, r.projeto] : ['Hora de trabalho', r.hora];
  $('p-item').textContent = item[0];
  $('p-valor').textContent = brl(item[1]);
  $('p-link').href = montarLink(item[0], item[1]);
  proximo.hidden = false;
  $('barra-valor').textContent = brl(r.hora);
  barra.hidden = false;
  conferirBarra();
  return `Preço mínimo da hora: ${brl(r.hora)}${r.avisos.includes('mei_acima_do_limite') ? '. O faturamento passa do limite do MEI' : ''}`;
});

addEventListener('scroll', () => { if (!pedido) pedido = requestAnimationFrame(conferirBarra); }, { passive: true });
$('ver-conta').addEventListener('click', (e) => {
  e.preventDefault();
  const conta = $('conta');
  conta.open = true;
  conta.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  conta.querySelector('summary').focus({ preventScroll: true });
});
