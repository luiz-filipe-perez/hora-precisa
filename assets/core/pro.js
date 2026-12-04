import { formatarDinheiro } from './numero.js';

export const PLANOS = { mensal: 'Pro mensal', kit: 'Kit Pro' };
export const RESPOSTAS = { clientes: 'Clientes salvos', pagou: 'Saber quem pagou', lembrete: 'Lembrete de cobrança', logo: 'Só o logo' };

export const preco = (v) => `R$ ${Number.isInteger(v) ? v : formatarDinheiro(v)}`;

export const assuntoLista = (plano, resposta) => ['Lista Pro', PLANOS[plano], RESPOSTAS[resposta]].filter(Boolean).join(' · ');
