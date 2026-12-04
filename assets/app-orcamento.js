import { totais } from './core/orcamento.js';
import { reaisExtenso } from './core/extenso.js';
import { SITE, PRO_ATIVO } from './config.js';
import { lerNumero, formatarDinheiro } from './core/numero.js';
import { brl, $, formatarAoSair } from './ui.js';
import { lerLink } from './core/link-orcamento.js';
import { esc } from './core/html.js';
import { contar } from './core/eventos.js';

const CHAVE = 'orcamento-rascunho-v1';
const CAMPOS = ['numero', 'data', 'meuNome', 'meuDoc', 'meuContato', 'meuEndereco', 'cliNome', 'cliDoc', 'cliContato', 'desconto', 'validade', 'pagamento', 'obs', 'referente', 'cidade'];
const form = $('form');
const lista = $('itens');
let logo = ''; // só usado quando PRO_ATIVO

const hoje = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const dataBr = (iso) => (/^\d{4}-\d\d-\d\d$/.test(iso) ? iso.split('-').reverse().join('/') : '');
const tipo = () => form.elements.tipo.value;

function novoItem({ desc = '', qtd = 1, valor = '' } = {}) {
  const li = document.createElement('li');
  li.innerHTML = `<label class="desc">Descrição<input type="text" data-k="desc"></label>
  <label>Qtd.<input type="text" data-k="qtd" inputmode="decimal"></label>
  <label>Valor unitário (R$)<input type="text" data-k="valor" inputmode="decimal" data-dinheiro></label>
  <button type="button" class="botao leve">Remover item</button>`;
  Object.entries({ desc, qtd: String(qtd).replace('.', ','), valor: formatarDinheiro(valor) }).forEach(([k, v]) => { li.querySelector(`[data-k=${k}]`).value = v; });
  li.querySelector('button').addEventListener('click', () => { li.remove(); desenhar(); $('mais').focus(); });
  lista.append(li);
  return li;
}

const lerItens = () => [...lista.children].map((li) => {
  const v = (k) => li.querySelector(`[data-k=${k}]`).value;
  return { desc: v('desc'), qtd: lerNumero(v('qtd')), valor: lerNumero(v('valor')) };
});

function ler() {
  const d = { tipo: tipo(), itens: lerItens() };
  CAMPOS.forEach((c) => { d[c] = $(c).value; });
  return d;
}

function salvar(d) {
  try { localStorage.setItem(CHAVE, JSON.stringify(d)); $('salvo').textContent = 'Rascunho salvo neste navegador.'; }
  catch { $('salvo').textContent = 'Não foi possível salvar o rascunho neste navegador.'; }
}

const parte = (titulo, linhas) => `<div><h3>${titulo}</h3><p>${linhas.filter(Boolean).map(esc).join('<br>') || '—'}</p></div>`;
const bloco = (titulo, texto) => (texto ? `<h3>${titulo}</h3><p class="pre">${esc(texto)}</p>` : '');

function documento(d) {
  const t = totais(d.itens, lerNumero(d.desconto));
  const recibo = d.tipo === 'recibo';
  const tabela = `<table><thead><tr><th>Descrição</th><th>Qtd.</th><th>Unitário</th><th>Total</th></tr></thead><tbody>${d.itens.map((i, n) => `<tr><td>${esc(i.desc) || '—'}</td><td>${i.qtd.toLocaleString('pt-BR')}</td><td>${brl(i.valor)}</td><td>${brl(t.linhas[n])}</td></tr>`).join('')}</tbody>
  <tfoot>${t.desconto ? `<tr><th colspan="3">Subtotal</th><td>${brl(t.subtotal)}</td></tr><tr><th colspan="3">Desconto</th><td>− ${brl(t.desconto)}</td></tr>` : ''}<tr class="total"><th colspan="3">Total</th><td>${brl(t.total)}</td></tr></tfoot></table>`;
  const cab = `<header class="doc-cab">${PRO_ATIVO && logo ? `<img src="${logo}" alt="Logo">` : ''}<h2>${recibo ? 'Recibo' : 'Orçamento'}${d.numero ? ` nº ${esc(d.numero)}` : ''}</h2><p>${dataBr(d.data)}</p></header>`;
  const partes = `<div class="partes">${parte(recibo ? 'Emitente' : 'De', [d.meuNome, d.meuDoc, d.meuContato, d.meuEndereco])}${parte(recibo ? 'Pagador' : 'Para', [d.cliNome, d.cliDoc, d.cliContato])}</div>`;
  const frase = recibo ? `<p class="declaracao">Recebi de <strong>${esc(d.cliNome) || '________'}</strong>${d.cliDoc ? ` (${esc(d.cliDoc)})` : ''} a quantia de <strong>${brl(t.total)}</strong> (${reaisExtenso(t.total) ?? 'valor alto demais para escrever por extenso'}), referente a: ${esc(d.referente) || 'itens descritos abaixo'}.</p>` : '';
  const fim = recibo
    ? `${bloco('Forma de pagamento', d.pagamento)}${bloco('Observações', d.obs)}<p class="local">${[d.cidade && esc(d.cidade), dataBr(d.data)].filter(Boolean).join(', ')}</p><p class="assinatura">${esc(d.meuNome) || 'Assinatura'}${d.meuDoc ? `<br>${esc(d.meuDoc)}` : ''}</p>`
    : `${bloco('Validade', d.validade)}${bloco('Condições de pagamento', d.pagamento)}${bloco('Observações', d.obs)}`;
  const rodape = PRO_ATIVO ? '' : `<p class="feito">Feito com ${esc(SITE.nome)}</p>`;
  return cab + partes + frase + tabela + fim + rodape;
}

function desenhar() {
  const d = ler();
  form.querySelectorAll('[data-so]').forEach((el) => { el.hidden = el.dataset.so !== d.tipo; });
  $('folha').innerHTML = documento(d);
  $('barra-total').textContent = brl(totais(d.itens, lerNumero(d.desconto)).total);
  $('barra-rotulo').textContent = d.tipo === 'recibo' ? 'Total do recibo' : 'Total do orçamento';
  salvar(d);
}

function carregar() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(CHAVE)); } catch { /* rascunho ilegível: começa do zero */ }
  form.reset();
  lista.textContent = '';
  CAMPOS.forEach((c) => { if (typeof d?.[c] === 'string') $(c).value = d[c]; });
  $('desconto').value = formatarDinheiro($('desconto').value);
  if (!$('data').value) $('data').value = hoje();
  if (d?.tipo === 'recibo') form.elements.tipo.value = 'recibo';
  (Array.isArray(d?.itens) && d.itens.length ? d.itens : [{}]).forEach(novoItem);
  $('b-meus').open = !$('meuNome').value;
  $('b-cliente').open = $('b-itens').open = true;
  $('b-cond').open = ['validade', 'pagamento', 'obs', 'referente', 'cidade'].some((c) => $(c).value);
  $('trazido').textContent = '';
  desenhar();
}

function trazerDoLink() {
  const l = lerLink(location.search);
  if (!l) return;
  const itens = [l, ...(l.mais || [])].filter((i) => i.desc !== '' || i.valor !== null);
  const temItem = itens.length > 0;
  if (l.tipo) form.elements.tipo.value = l.tipo;
  if (temItem) {
    const vazio = [...lista.children].find((li) => [...li.querySelectorAll('input')].every((i) => !i.value || i.dataset.k === 'qtd'));
    vazio?.remove();
    itens.forEach((i) => novoItem({ desc: i.desc, qtd: 1, valor: i.valor ?? '' }));
  }
  history.replaceState(null, '', location.pathname);
  desenhar();
  if (!temItem) return;
  $('b-itens').open = true;
  const frase = itens.map((i) => `${i.desc || 'sem descrição'}${i.valor ? `, ${brl(i.valor)}` : ''}`).join('; ');
  $('trazido').textContent = `${itens.length > 1 ? 'Itens trazidos' : 'Item trazido'} da calculadora: ${frase}.`;
}

form.addEventListener('input', desenhar);
formatarAoSair(form, desenhar);
form.addEventListener('submit', (e) => e.preventDefault());
$('mais').addEventListener('click', () => { novoItem().querySelector('input').focus(); desenhar(); });
$('imprimir').addEventListener('click', () => window.print());
addEventListener('afterprint', () => { contar('pdf'); $('faixa-pro').hidden = false; });
$('limpar').addEventListener('click', () => {
  if (!window.confirm('Apagar o rascunho salvo e começar de novo?')) return;
  try { localStorage.removeItem(CHAVE); } catch { /* sem armazenamento */ }
  carregar();
});

if ('IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => {
    $('barra-folha').classList.toggle('visivel', !e.isIntersecting && e.boundingClientRect.top > 0);
  }, { rootMargin: '0px 0px -96px 0px' }).observe($('previa'));
}

if (PRO_ATIVO) {
  $('pro').hidden = false;
  $('logo-vitrine').hidden = true;
  $('logo').addEventListener('change', (e) => {
    const arq = e.target.files[0];
    if (!arq) return;
    const leitor = new FileReader();
    leitor.onload = () => { logo = leitor.result; desenhar(); };
    leitor.readAsDataURL(arq);
  });
}
carregar();
trazerDoLink();
