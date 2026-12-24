import { faixaCgsn198 } from './core/passou-limite.js';
import { brl, num, val, $, linhas, ligar, formatarAoSair } from './ui.js';
import { principal, cartoes, barraFixa } from './resultado.js';

const barra = barraFixa();
formatarAoSair($('form'));

const TEXTO = {
  dentro: ['Não se aplica', 'Não passou do limite de 2026', '<p class="ok">O faturamento ficou dentro do limite de 2026. Esta regra de janeiro de 2027 não se aplica ao seu caso.</p>'],
  continua: ['Continua', 'Continua MEI', '<p class="aviso">Você passou o limite em até 20%. Pela Resolução CGSN 198/2026, continua automaticamente no MEI a partir de 1º de janeiro de 2027, se cumprir as demais condições do Simei.</p>'],
  novoPedido: ['Pede de novo', 'Pode pedir de novo o Simei', '<p class="aviso">Você passou mais de 20% do limite, mas ficou até o teto novo. Pela Resolução CGSN 198/2026, pode apresentar novo pedido de opção pelo Simei em janeiro de 2027.</p>'],
  naoPode: ['Não pode', 'Não pode optar pelo Simei', '<p class="aviso">Você passou do teto novo. Pela Resolução CGSN 198/2026, não pode optar pelo Simei em janeiro de 2027. Fale com um contador sobre o regime que vale para você.</p>'],
};

ligar($('form'), () => {
  const abertura = Number(val('abertura'));
  if (!val('faturado').trim()) {
    const frase = 'Digite o que você faturou em 2026. Se não faturou nada, digite 0.';
    $('resultado').innerHTML = `<p class="nota">${frase}</p>`;
    barra.esconder();
    return frase;
  }
  const faturado = num('faturado');
  const r = faixaCgsn198(faturado, abertura);
  const [curto, rotulo, msg] = TEXTO[r.faixa];
  $('resultado').innerHTML = principal('Opção pelo Simei em janeiro de 2027', curto)
    + cartoes([['Limite de 2026', brl(r.limite)], ['Limite mais 20%', brl(r.ate20)], ['Teto novo', brl(r.teto2027)]])
    + msg
    + '<p class="nota">Conta de apoio: só o faturamento. Não verifica as outras condições do Simei nem calcula imposto sobre o excesso.</p>';
  $('conta-corpo').innerHTML = linhas([
    [r.meses < 12 ? `Limite de 2026 (${brl(6750)} × ${r.meses} ${r.meses === 1 ? 'mês' : 'meses'})` : 'Limite de 2026', brl(r.limite)],
    ['Limite mais 20%', brl(r.ate20)],
    [r.meses < 12 ? `Teto novo (${brl(9166.67)} × ${r.meses} ${r.meses === 1 ? 'mês' : 'meses'})` : 'Teto novo (2027)', brl(r.teto2027)],
    ['Faturado em 2026', brl(faturado)],
    ['Quanto passou do limite de 2026', brl(r.excesso), 'total'],
  ]);
  barra.mostrar('Faixa em janeiro de 2027', rotulo);
  return `${rotulo}. Faturado ${brl(faturado)}`;
});
