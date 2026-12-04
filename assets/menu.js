import { contar } from './core/eventos.js';

const botao = document.querySelector('.topo .menu');
const nav = document.getElementById('nav-principal');
if (botao && nav) {
  const definir = (aberto) => { botao.setAttribute('aria-expanded', String(aberto)); nav.classList.toggle('aberto', aberto); };
  botao.addEventListener('click', () => definir(botao.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && botao.getAttribute('aria-expanded') === 'true') { definir(false); botao.focus(); }
  });
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-evento], .proximo a.botao');
  if (el) contar(el.dataset.evento || 'proximo_passo');
});
document.getElementById('quero-contador')?.addEventListener('click', () => {
  document.getElementById('contador-resposta').textContent = 'Em breve indicaremos contadores parceiros.';
});
