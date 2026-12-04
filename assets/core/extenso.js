const U = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const D = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
const ESCALAS = [['', ''], ['mil', 'mil'], ['milhão', 'milhões'], ['bilhão', 'bilhões']];

function ate999(n) {
  if (n === 100) return 'cem';
  const p = [];
  if (n >= 100) p.push(C[Math.floor(n / 100)]);
  const r = n % 100;
  if (r >= 20) { p.push(D[Math.floor(r / 10)]); if (r % 10) p.push(U[r % 10]); }
  else if (r) p.push(U[r]);
  return p.join(' e ');
}

export function inteiroExtenso(n) {
  if (n === 0) return 'zero';
  const grupos = [];
  for (let e = 0; n > 0; e++, n = Math.floor(n / 1000)) {
    const g = n % 1000;
    if (g) grupos.unshift({ g, e });
  }
  return grupos.map(({ g, e }, i) => {
    const nome = ESCALAS[e][g === 1 ? 0 : 1];
    const texto = e === 1 && g === 1 ? 'mil' : [ate999(g), nome].filter(Boolean).join(' ');
    if (i === 0) return texto;
    const e_ = i === grupos.length - 1 && (g < 100 || g % 100 === 0);
    return (e_ ? ' e ' : ' ') + texto;
  }).join('');
}

export function reaisExtenso(valor) {
  const total = Math.round(Math.max(0, valor || 0) * 100);
  if (total >= 1e14) return null;
  const reais = Math.floor(total / 100);
  const cent = total % 100;
  const partes = [];
  if (reais) {
    const de = reais >= 1e6 && reais % 1e6 === 0 ? 'de ' : '';
    partes.push(`${inteiroExtenso(reais)} ${de}${reais === 1 ? 'real' : 'reais'}`);
  }
  if (cent) partes.push(`${inteiroExtenso(cent)} ${cent === 1 ? 'centavo' : 'centavos'}`);
  return partes.join(' e ') || 'zero reais';
}
