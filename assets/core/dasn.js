import { MEI_2026 } from './tabelas.js';
import { lerNumero, formatarDinheiro } from './numero.js';

const centavos = (v) => Math.round(v * 100) / 100;

function ler(texto) {
  const t = String(texto ?? '').trim();
  if (!t) return 0;
  const v = lerNumero(t);
  const naoEhNumero = v === 0 && formatarDinheiro(t) !== '0,00' && formatarDinheiro(t) !== '-0,00';
  return naoEhNumero || v < 0 ? null : v;
}

export function somarDasn({ meses, comercio = '', abertura = 1 }) {
  const valores = meses.map(ler);
  const parte = ler(comercio);
  const invalidos = valores.flatMap((v, i) => (v === null ? [i + 1] : []));
  if (parte === null) invalidos.push('comercio');
  const total = centavos(valores.reduce((s, v) => s + (v ?? 0), 0));
  const ativos = 12 - abertura + 1;
  const limite = ativos >= 12 ? MEI_2026.limiteAnual : MEI_2026.limiteMensal * ativos;
  const teto20 = centavos(limite * (1 + MEI_2026.tolerancia));
  return {
    vazio: [...meses, comercio].every((t) => !String(t ?? '').trim()),
    invalidos,
    total,
    comercio: parte ?? 0,
    servicos: centavos(Math.max(0, total - (parte ?? 0))),
    comercioMaior: (parte ?? 0) > total,
    antesDaAbertura: valores.slice(0, abertura - 1).some((v) => v > 0),
    limite,
    teto20,
    falta: centavos(Math.max(0, limite - total)),
    excesso: centavos(Math.max(0, total - limite)),
    faixa: total > teto20 ? 'acima20' : total > limite ? 'ate20' : 'dentro',
  };
}
