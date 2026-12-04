import { r2 } from './impostos.js';

export const TIPOS_SITE = [
  { id: 'institucional', nome: 'Institucional em tema pronto', min: 12, max: 24, horas: 18 },
  { id: 'landing', nome: 'Landing page em editor visual', min: 2, max: 6, horas: 4 },
  { id: 'loja', nome: 'Loja virtual simples', min: 30, max: 60, horas: 45 },
  { id: 'completo', nome: 'Site ajustado, com extras', min: 40, max: 100, horas: 70 },
];

export function precoProjeto({ hora, horas, folga = 0.2, extras = 0 }) {
  if (!(hora > 0) || !(horas > 0)) return null;
  const trabalho = r2(hora * horas);
  const f = r2(trabalho * Math.max(0, folga || 0));
  const e = r2(Math.max(0, extras || 0));
  return { trabalho, folga: f, extras: e, total: r2(trabalho + f + e) };
}

export function precoPacote({ hora, posts, horasPorPost, horasGestao }) {
  const horasPosts = r2(Math.max(0, posts || 0) * Math.max(0, horasPorPost || 0));
  const gestao = Math.max(0, horasGestao || 0);
  const horas = r2(horasPosts + gestao);
  if (!(hora > 0) || !(horas > 0)) return null;
  const valorPosts = r2(hora * horasPosts);
  const valorGestao = r2(hora * gestao);
  return { horasPosts, horas, valorPosts, valorGestao, total: r2(valorPosts + valorGestao) };
}

export const HORAS_VIDEO = { reels: 2, youtube: 8 };

export function precoVideo({ hora, linhas, folga = 0.2, extras = 0 }) {
  const itens = linhas.map(({ id, qtd, horasPorVideo }) => {
    const horas = r2(Math.max(0, qtd || 0) * Math.max(0, horasPorVideo || 0));
    return { id, qtd, horas, ...precoProjeto({ hora, horas, folga }) };
  }).filter((i) => i.total > 0);
  if (!itens.length) return null;
  const soma = (k) => r2(itens.reduce((s, i) => s + i[k], 0));
  const e = r2(Math.max(0, extras || 0));
  return { itens, horas: soma('horas'), trabalho: soma('trabalho'), folga: soma('folga'), extras: e, total: r2(soma('total') + e) };
}
