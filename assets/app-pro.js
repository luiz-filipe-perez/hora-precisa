import { PLANOS, assuntoLista } from './core/pro.js';
import { contar } from './core/eventos.js';
import { $ } from './ui.js';

let plano = '';
let resposta = '';

function atualizarEmail() {
  const link = $('entrar'); // só existe com a caixa de e-mail ativa
  if (link) link.href = `${link.href.split('?')[0]}?subject=${encodeURIComponent(assuntoLista(plano, resposta))}`;
}

function escolher(id) {
  plano = id;
  document.querySelectorAll('[data-plano]').forEach((b) => b.classList.toggle('lima', b.dataset.plano === id));
  $('escolhido').textContent = `Você escolheu: ${PLANOS[id]}.`;
  $('pergunta').hidden = false;
  atualizarEmail();
  $('t-pergunta').focus();
}

document.querySelectorAll('[data-plano]').forEach((b) => b.addEventListener('click', () => escolher(b.dataset.plano)));
document.querySelectorAll('[data-resposta]').forEach((b) => b.addEventListener('click', () => {
  resposta = b.dataset.resposta;
  document.querySelectorAll('[data-resposta]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
  $('lista').hidden = false;
  atualizarEmail();
  $('t-lista').focus();
}));

const pedido = new URLSearchParams(location.search).get('plano');
if (Object.hasOwn(PLANOS, pedido ?? '')) {
  contar.jaContado(`preco_${pedido}`);
  escolher(pedido);
}
