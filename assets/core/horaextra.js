import { DIVISORES, ADICIONAL_MINIMO } from './tabelas.js';
import { lerNumero, formatarDinheiro } from './numero.js';

const centavos = (v) => Math.round((v + 1e-9) * 100) / 100;

function ler(texto) {
  const t = String(texto ?? '').trim();
  if (!t) return 0;
  const v = lerNumero(t);
  const naoEhNumero = v === 0 && formatarDinheiro(t) !== '0,00' && formatarDinheiro(t) !== '-0,00';
  return naoEhNumero || v < 0 ? null : v;
}

export function calcularHoraExtra({ salario, horas, jornada, percentual: adicional }) {
  const s = ler(salario);
  const h = ler(horas);
  const percentual = ler(adicional);
  const vazio = !String(salario ?? '').trim();
  const invalidos = [...(!vazio && !s ? ['salario'] : []), ...(h === null ? ['horas'] : []), ...(percentual === null || percentual < ADICIONAL_MINIMO ? ['percentual'] : [])];
  if (vazio || invalidos.length) return { vazio, invalidos };
  const conta = (divisor) => {
    const hora = s / divisor;
    const extra = hora * (1 + percentual / 100);
    return { divisor, valorHora: centavos(hora), valorExtra: centavos(extra), total: centavos(extra * h) };
  };
  const atual = conta(DIVISORES[jornada]);
  const antigo = jornada === 42 ? conta(DIVISORES[44]) : null;
  return {
    vazio, invalidos, salario: s, horas: h, percentual, ...atual, antigo,
    diferenca: antigo && centavos(atual.total - antigo.total),
    salarioMaisExtras: centavos(s + atual.total),
  };
}
