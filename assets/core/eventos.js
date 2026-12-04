import { SITE } from '../config.js';
import { RESPOSTAS } from './pro.js';

export const EVENTOS = ['calculou', 'proximo_passo', 'pdf', 'preco_mensal', 'preco_kit', ...Object.keys(RESPOSTAS).map((r) => `resposta_${r}`), 'contador_clique'];

export function criarContador(site, nav = () => globalThis.navigator) {
  const vistos = new Set();
  const chave = (nome) => (nome.startsWith('resposta_') ? 'resposta' : nome);
  const contar = (nome) => {
    if (!site.eventos || !EVENTOS.includes(nome) || vistos.has(chave(nome))) return;
    vistos.add(chave(nome));
    nav()?.sendBeacon?.('/api/evento', nome);
  };
  contar.jaContado = (nome) => vistos.add(chave(nome));
  return contar;
}

export const contar = criarContador(SITE);
