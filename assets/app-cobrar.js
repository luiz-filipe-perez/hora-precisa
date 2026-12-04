import { precoProjeto, precoPacote, precoVideo, TIPOS_SITE, HORAS_VIDEO } from './core/cobrar.js';
import { precoHora } from './core/freela.js';
import { montarLink, montarLinkItens } from './core/link-orcamento.js';
import { formatarDinheiro } from './core/numero.js';
import { brl, num, val, $, linhas, ligar } from './ui.js';
import { SITE } from './config.js';
import { principal, cartoes, barraFixa } from './resultado.js';

const form = $('form');
const barra = barraFixa();
const modo = form.dataset.modo; // site | logo | social | video
const horasBr = (h) => `${h.toLocaleString('pt-BR')} h`;
const tipoSite = () => TIPOS_SITE.find((t) => t.id === val('tipo'));

let horaSugerida = null;
function sugerir() {
  const r = precoHora({ rendaLiquida: num('nRenda'), custosMensais: num('nCustos'), horasFaturaveisSemana: num('nHoras'), regime: val('nRegime'), atividadeMei: 'servico' });
  horaSugerida = !r.erro && r.hora > 0 ? r.hora : null;
  $('n-hora').textContent = horaSugerida ? brl(horaSugerida) : '—';
  $('n-usar').disabled = !horaSugerida;
  $('n-aviso').hidden = !r.avisos?.includes('mei_acima_do_limite');
  $('n-link').href = `${SITE.base}/preco-da-hora-freelancer/?${new URLSearchParams({ renda: num('nRenda'), horas: num('nHoras') })}`;
}

function projeto() {
  const t = modo === 'site' ? tipoSite() : null;
  if (t) $('faixa-horas').textContent = `Faixa citada: ${t.min} a ${t.max} h. O campo começa no meio dela.`;
  const horas = num('horas');
  const r = precoProjeto({ hora: num('valorHora'), horas, folga: num('folga') / 100, extras: num('extras') });
  if (!r) return null;
  const nome = t ? `Criação de site (${t.nome.toLowerCase()})` : 'Criação de logotipo';
  const faixa = t && [t.min, t.max].map((h) => precoProjeto({ hora: num('valorHora'), horas: h, folga: num('folga') / 100, extras: num('extras') }).total);
  return {
    rotulo: modo === 'site' ? 'Preço do site' : 'Preço da logo',
    total: r.total,
    cartoes: [
      [`${horasBr(horas)} de trabalho`, brl(r.trabalho)],
      [`Folga de ${num('folga').toLocaleString('pt-BR')}%`, brl(r.folga)],
      ...(faixa ? [[`Se levar de ${t.min} a ${t.max} h`, `${brl(faixa[0])} a ${brl(faixa[1])}`]] : []),
    ],
    linhas: [
      [`Trabalho: ${horasBr(horas)} × ${brl(num('valorHora'))}`, brl(r.trabalho)],
      [`Folga para imprevistos (${num('folga').toLocaleString('pt-BR')}%)`, brl(r.folga)],
      ['Custos do projeto', brl(r.extras)],
      ['Preço do projeto', brl(r.total), 'total'],
    ],
    item: nome,
    link: montarLink(nome, r.total),
  };
}

function pacote() {
  const posts = num('posts');
  const r = precoPacote({ hora: num('valorHora'), posts, horasPorPost: num('horasPost'), horasGestao: num('gestao') });
  if (!r) return null;
  const itens = [];
  if (r.valorPosts > 0) itens.push([`Social media: ${posts.toLocaleString('pt-BR')} posts por mês`, r.valorPosts]);
  if (r.valorGestao > 0) itens.push(['Social media: gestão mensal (planejamento, respostas e relatório)', r.valorGestao]);
  return {
    rotulo: 'Pacote por mês',
    total: r.total,
    cartoes: [['Horas no mês', horasBr(r.horas)], ['Posts', brl(r.valorPosts)], ['Gestão', brl(r.valorGestao)]],
    linhas: [
      [`Posts: ${posts.toLocaleString('pt-BR')} × ${horasBr(num('horasPost'))} = ${horasBr(r.horasPosts)}`, brl(r.valorPosts)],
      [`Gestão: ${horasBr(num('gestao'))} × ${brl(num('valorHora'))}`, brl(r.valorGestao)],
      ['Pacote mensal', brl(r.total), 'total'],
    ],
    item: itens.length > 1 ? 'Posts e gestão (2 itens)' : itens[0][0],
    link: montarLinkItens(itens),
  };
}

function video() {
  const formato = val('formato');
  const mensal = formato === 'pacote';
  $('v-avulso').hidden = mensal;
  $('v-pacote').hidden = !mensal;
  const linha = (id, qtd, horas) => ({ id, qtd: num(qtd), horasPorVideo: num(horas) });
  const r = precoVideo({
    hora: num('valorHora'),
    linhas: mensal ? [linha('reels', 'reelsQtd', 'reelsHoras'), linha('youtube', 'ytQtd', 'ytHoras')] : [linha(formato, 'videos', 'horas')],
    folga: num('folga') / 100,
    extras: num('extras'),
  });
  if (!r) return null;
  const nome = (i) => `Edição de ${i.qtd.toLocaleString('pt-BR')} ${i.id === 'reels' ? (i.qtd === 1 ? 'reel' : 'reels') : `${i.qtd === 1 ? 'vídeo' : 'vídeos'} para YouTube`}${mensal ? ' por mês' : ''}`;
  const itens = r.itens.map((i) => [nome(i), i.total]);
  if (r.extras > 0) itens.push(['Custos do projeto (trilha, imagens, plugins)', r.extras]);
  return {
    rotulo: mensal ? 'Pacote por mês' : 'Preço da edição',
    total: r.total,
    cartoes: [['Horas de trabalho', horasBr(r.horas)], ['Trabalho', brl(r.trabalho)], [`Folga de ${num('folga').toLocaleString('pt-BR')}%`, brl(r.folga)]],
    linhas: [
      ...r.itens.map((i) => [`${nome(i)}: ${horasBr(i.horas)} × ${brl(num('valorHora'))}`, brl(i.trabalho)]),
      [`Folga para imprevistos (${num('folga').toLocaleString('pt-BR')}%)`, brl(r.folga)],
      ['Custos do projeto', brl(r.extras)],
      [mensal ? 'Pacote mensal' : 'Preço da edição', brl(r.total), 'total'],
    ],
    item: itens.length > 1 ? `${itens.length} itens` : itens[0][0],
    link: itens.length > 1 ? montarLinkItens(itens) : montarLink(itens[0][0], r.total),
  };
}

function desenhar() {
  sugerir();
  const r = modo === 'social' ? pacote() : modo === 'video' ? video() : projeto();
  const proximo = $('proximo');
  if (!r) {
    const texto = modo === 'social' ? 'Informe o preço da hora e as horas do mês maiores que zero.' : 'Informe o preço da hora e as horas maiores que zero.';
    $('resultado').innerHTML = `<p class="aviso">${texto}</p>`;
    $('conta-corpo').textContent = '';
    proximo.hidden = true;
    barra.esconder();
    return texto;
  }
  $('resultado').innerHTML = principal(r.rotulo, brl(r.total)) + cartoes(r.cartoes);
  $('conta-corpo').innerHTML = linhas(r.linhas);
  $('p-item').textContent = r.item;
  $('p-valor').textContent = brl(r.total);
  $('p-link').href = r.link;
  proximo.hidden = false;
  barra.mostrar(r.rotulo, brl(r.total));
  return `${r.rotulo}: ${brl(r.total)}`;
}

$('tipo')?.addEventListener('input', () => { $('horas').value = tipoSite().horas; });
$('formato')?.addEventListener('input', () => { if (HORAS_VIDEO[val('formato')]) $('horas').value = HORAS_VIDEO[val('formato')]; });
$('n-usar').addEventListener('click', () => {
  if (!horaSugerida) return;
  $('valorHora').value = formatarDinheiro(horaSugerida);
  $('valorHora').dispatchEvent(new Event('input', { bubbles: true }));
  $('nao-sei').open = false;
  $('valorHora').focus();
});
ligar(form, desenhar);
