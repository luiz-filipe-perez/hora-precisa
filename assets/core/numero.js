function interpretar(texto) {
  if (typeof texto === 'number') return Number.isFinite(texto) ? texto : null;
  let s = String(texto ?? '').replace(/R\$|\s/g, '').replace('−', '-');
  const virgula = s.lastIndexOf(',');
  if (virgula >= 0 && s.lastIndexOf('.') > virgula) s = s.replace(/,/g, ''); // formato americano: 6,000.50
  else if (virgula >= 0) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); // só milhar: 6.000
  return /^-?(\d+(\.\d*)?|\.\d+)$/.test(s) ? Number(s) : null;
}

export const lerNumero = (texto) => interpretar(texto) ?? 0;

export function formatarDinheiro(texto) {
  const v = interpretar(texto);
  return v === null ? String(texto) : v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
