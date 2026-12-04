import { precoHora } from './core/freela.js';
import { montarLink, GERADOR } from './core/link-orcamento.js';
import { SITE } from './config.js';
import { brl, num, $, formatarAoSair } from './ui.js';
import { contar } from './core/eventos.js';

const form = $('rapida');
let espera;
function rodar() {
  const renda = num('r-renda');
  const horas = num('r-horas');
  const r = precoHora({
    rendaLiquida: renda, custosMensais: 300, regime: 'mei', atividadeMei: 'servico', inclui13: true,
    semanasFerias: 4, semanasOutras: 2, horasFaturaveisSemana: horas, diasSemana: 5, horasProjeto: 40, folgaProjeto: 0.2,
  });
  const ok = !r.erro && r.hora > 0;
  $('r-hora').innerHTML = ok ? `${brl(r.hora)}<small> /hora</small>` : '—';
  $('r-usar').href = ok ? montarLink('Hora de trabalho', r.hora) : GERADOR;
  $('r-conta').href = `${SITE.base}/preco-da-hora-freelancer/?${new URLSearchParams({ renda, horas })}`;
  return ok ? `Preço mínimo da hora: ${brl(r.hora)}` : 'Informe renda e horas maiores que zero.';
}
form.addEventListener('input', () => {
  const frase = rodar();
  contar('calculou');
  clearTimeout(espera);
  espera = setTimeout(() => { $('r-anuncio').textContent = frase; }, 800);
});
form.addEventListener('submit', (e) => { e.preventDefault(); rodar(); });
formatarAoSair(form);
rodar();
