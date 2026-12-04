import { lerNumero, formatarDinheiro } from './core/numero.js';
import { contar } from './core/eventos.js';

export const brl = (v) => (v == null || Number.isNaN(v) ? '—' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));
export const pct = (v, d = 2) => (v * 100).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
export const num = (id) => lerNumero(document.getElementById(id).value);
export const val = (id) => document.getElementById(id).value;
export const chk = (id) => document.getElementById(id).checked;
export const $ = (id) => document.getElementById(id);
export function linhas(rows) {
  return `<table class="passos"><tbody>${rows.map(([a, b, cls]) => `<tr class="${cls || ''}"><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`;
}
export function formatarAoSair(form, depois) {
  form.addEventListener('focusout', (e) => {
    if (!e.target.matches('[data-dinheiro]')) return;
    const novo = formatarDinheiro(e.target.value);
    if (novo === e.target.value) return;
    e.target.value = novo;
    depois?.();
  });
}
export function ligar(form, fn) {
  let espera;
  const run = () => {
    const frase = fn();
    clearTimeout(espera);
    espera = setTimeout(() => { $('anuncio').textContent = frase; }, 800);
  };
  form.addEventListener('input', () => { run(); contar('calculou'); });
  form.addEventListener('submit', (e) => { e.preventDefault(); run(); contar('calculou'); });
  formatarAoSair(form);
  fn(); // ao abrir a página não há o que anunciar
}
