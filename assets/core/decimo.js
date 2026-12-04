export const ANO = 2026;
const iso = (m, d) => `${ANO}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const data = (t) => (/^\d{4}-\d{2}-\d{2}$/.test(t || '') ? t : '');

export function avos({ admissao = '', saida = '', faltas = [] } = {}) {
  const inicio = data(admissao);
  const fim = data(saida);
  const meses = Array.from({ length: 12 }, (_, i) => {
    const ultimo = new Date(Date.UTC(ANO, i + 1, 0)).getUTCDate();
    const de = inicio && inicio > iso(i + 1, 1) ? (inicio > iso(i + 1, ultimo) ? null : Number(inicio.slice(8))) : 1;
    const ate = fim && fim < iso(i + 1, ultimo) ? (fim < iso(i + 1, 1) ? null : Number(fim.slice(8))) : ultimo;
    const noContrato = de === null || ate === null ? 0 : Math.max(0, ate - de + 1);
    const f = Math.min(noContrato, Math.max(0, Math.floor(faltas[i] || 0)));
    const dias = noContrato - f;
    return { mes: i + 1, noContrato, faltas: f, dias, conta: dias >= 15 };
  });
  return { avos: meses.filter((m) => m.conta).length, meses };
}
