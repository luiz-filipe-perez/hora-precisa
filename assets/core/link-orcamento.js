import { SITE } from '../config.js';

export const GERADOR = `${SITE.base}/gerador-de-orcamento-e-recibo/`;
const MAX_DESC = 120;
const MAX_VALOR = 1e9;
const TIPOS = ['orcamento', 'recibo'];
const MAX_ITENS = 5;

export function montarLink(item, valor, tipo) {
  const p = new URLSearchParams({ item: String(item) });
  if (valor > 0) p.set('valor', (Math.round(valor * 100) / 100).toFixed(2));
  if (TIPOS.includes(tipo)) p.set('tipo', tipo);
  return `${GERADOR}?${p}`;
}

export function montarLinkItens(itens) {
  const p = new URLSearchParams();
  for (const [item, valor] of itens) {
    p.append('item', String(item));
    p.append('valor', valor > 0 ? (Math.round(valor * 100) / 100).toFixed(2) : '');
  }
  return `${GERADOR}?${p}`;
}

const limparDesc = (t) => (t || '').replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_DESC);
function limparValor(t) {
  const bruto = (t || '').trim();
  const valor = /^\d{1,10}(\.\d{1,2})?$/.test(bruto) ? Number(bruto) : null;
  return valor !== null && valor > 0 && valor <= MAX_VALOR ? valor : null;
}

export function lerLink(busca) {
  const p = new URLSearchParams(busca);
  const tipo = TIPOS.includes(p.get('tipo')) ? p.get('tipo') : null;
  if (!p.has('item') && !p.has('valor') && !tipo) return null;
  const desc = limparDesc(p.get('item'));
  const valor = limparValor(p.get('valor'));
  const valores = p.getAll('valor');
  const mais = p.getAll('item').slice(1, MAX_ITENS).map((t, i) => ({ desc: limparDesc(t), valor: limparValor(valores[i + 1]) }))
    .filter((x) => x.desc || x.valor !== null);
  if (!desc && valor === null && !tipo && !mais.length) return null;
  return { desc, valor, ...(tipo && { tipo }), ...(mais.length && { mais }) };
}
