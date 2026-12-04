import { $ } from './ui.js';

export const principal = (rotulo, valor, nota = '') =>
  `<div class="valor-grande" id="principal"><span>${rotulo}</span><strong>${valor}${nota ? ` <small>${nota}</small>` : ''}</strong></div>`;
export const cartoes = (lista) =>
  `<div class="cartoes">${lista.map(([rotulo, valor, nota]) => `<div class="cartao"><span>${rotulo}</span><strong>${valor}</strong>${nota ? `<small>${nota}</small>` : ''}</div>`).join('')}</div>`;

export function barraFixa() {
  const barra = $('barra');
  let pedido = 0;
  const conferir = () => {
    pedido = 0;
    const alvo = $('principal');
    barra.classList.toggle('visivel', !!alvo && alvo.getBoundingClientRect().bottom < 0);
  };
  addEventListener('scroll', () => { if (!pedido) pedido = requestAnimationFrame(conferir); }, { passive: true });
  $('ver-conta').addEventListener('click', (e) => {
    e.preventDefault();
    const conta = $('conta');
    conta.open = true;
    conta.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    conta.querySelector('summary').focus({ preventScroll: true });
  });
  return {
    mostrar(rotulo, valor) {
      $('barra-rotulo').textContent = rotulo;
      $('barra-valor').textContent = valor;
      $('conta').hidden = false;
      barra.hidden = false;
      conferir();
    },
    esconder() {
      barra.hidden = true;
      $('conta').hidden = true;
    },
  };
}
