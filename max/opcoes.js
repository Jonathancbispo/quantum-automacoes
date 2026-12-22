// Atendimento por opções: respostas prontas, sem IA e sem custo por resposta.
// Cumpre o contrato da IA e acrescenta `menu` (os botões) e `passar` (a conversa vai para a equipe).
// A lista mostra só o que tem preço fechado. O resto entra em "Outras opções": o Max faz três perguntas e a equipe dá o valor.
// Quem escreve em vez de tocar é atendido por palavras-chave; o que não der para entender vai para uma pessoa.
import { NICHOS, SERVICOS, DUVIDAS, propostaNicho, propostaServico, resumoPrecos } from './conhecimento.js';
import { limpar, lerSinais, AFIRMA } from './palavras.js';

const DIAGNOSTICO = 'Quero o diagnóstico';
const DUVIDA = 'Tenho uma dúvida';
const OUTRA = 'Outra dúvida';
const DEPOIS = 'Agora não';
const PESSOA = 'Falar com uma pessoa';
const SITES = 'Sites e sistemas';
const OUTRAS = 'Outras opções';

const lista = (tela, itens) => ({ tela, itens: itens.map((i) => ({ titulo: i.titulo, descricao: i.chamada ?? '' })) });
const botoes = (tela, ...titulos) => ({ tela, itens: titulos.map((titulo) => ({ titulo })) });
const escrever = (tela) => ({ tela, itens: [] });
const MENUS = {
  negocio: () => lista('negocio', [
    ...NICHOS.filter((n) => n.agente), ...SERVICOS.filter((s) => s.naLista),
    { titulo: SITES, chamada: 'Site, sistema, painel ou automação' }, { titulo: OUTRAS, chamada: 'Outro negócio ou um agente do seu jeito' },
  ]),
  servico: () => lista('servico', SERVICOS.filter((s) => !s.agente)),
  proposta: () => botoes('proposta', DIAGNOSTICO, DUVIDA, DEPOIS),
  prazo: () => botoes('prazo', 'Este mês', 'Em até 3 meses', 'Sem pressa'),
  duvida: () => lista('duvida', [...DUVIDAS, { titulo: PESSOA }]),
  depois: () => botoes('depois', DIAGNOSTICO, OUTRA, PESSOA),
  // Aqui o cliente escreve.
  descrever: () => escrever('descrever'),
  ramo: () => escrever('ramo'),
  agente: () => escrever('agente'),
  atendimento: () => escrever('atendimento'),
};
const PERGUNTAS = {
  negocio: 'Qual é o seu negócio?', servico: 'O que você procura?', prazo: 'Para quando você precisa?', duvida: 'Qual é a sua dúvida?',
  descrever: 'Conte em uma mensagem o que você precisa.',
  ramo: 'Qual é o ramo do seu negócio?',
  atendimento: 'E como você quer o atendimento? Por exemplo: responder dia e noite, atender só fora do horário ou chamar você na hora de fechar.',
};
const perguntaAgente = (nicho) => `Como você quer que seja o agente? Conte o que ele precisa fazer. Por exemplo: ${(nicho?.faz.slice(0, 3) ?? ['Responder dúvidas', 'anotar pedidos', 'marcar horários']).join(', ').toLowerCase()}.`;
// O que o cliente escreve em cada pergunta aberta e onde isso fica guardado para a equipe.
const CAMPOS = { ramo: 'segmento', agente: 'necessidade', descrever: 'necessidade', atendimento: 'atendimento' };
const TITULOS = [...new Set([...NICHOS, ...SERVICOS, ...DUVIDAS].map((x) => x.titulo).concat(Object.values(MENUS).flatMap((m) => m().itens.map((i) => i.titulo))))];

const porTitulo = (itens, titulo) => itens.find((i) => i.titulo === titulo);
const porPalavra = (itens, texto) => itens.find((i) => i.palavras?.test(texto));
const PRECO = /quanto (custa|fica|sai|cobra|seria)|\bprecos?\b|\bvalor(es)?\b|mensalidade/;
const CURTO = 40;
const tituloDe = (texto) => TITULOS.find((t) => limpar(t) === limpar(texto).trim());
const ehArquivo = (texto) => texto.startsWith('[');
const soPerguntouPreco = (texto) => texto.length <= CURTO && PRECO.test(limpar(texto));
// Resposta a uma pergunta aberta. Um botão antigo, um áudio ou "quanto custa?" no meio não contam.
function respondeu(texto, tela) {
  if (!CAMPOS[tela] || ehArquivo(texto) || soPerguntouPreco(texto)) return false;
  const titulo = tituloDe(texto);
  return !titulo || (tela === 'ramo' && !!porTitulo(NICHOS, titulo));
}
// "Quero que ele passe o preço e chame um atendente" descreve o agente; só um pedido curto é para nós.
function pedidoDireto(m) {
  const s = lerSinais([m]);
  return m.texto.length <= CURTO && (s.pediuHumano || s.sairDaLista || s.semInteresse);
}

function decidir({ novas, menu, retomando, viuProposta, sinais, sinaisNovos, nicho, servico }) {
  const tela = menu?.tela;
  const ultima = novas.at(-1);
  const texto = limpar(novas.join('\n'));
  const toque = tituloDe(ultima);
  const perguntar = (qual, resposta = '') => ({ resposta, pergunta: qual === 'agente' ? perguntaAgente(nicho) : PERGUNTAS[qual], menu: MENUS[qual]() });
  // Nicho com valor recebe a proposta pronta; sem valor, segue para as perguntas de "Outras opções".
  const oferta = () => {
    if (nicho?.agente) return { resposta: propostaNicho(nicho), menu: MENUS.proposta() };
    if (nicho) return perguntar('agente', `Para ${nicho.nome}, a equipe monta a proposta com você.`);
    return servico?.agente ? { resposta: propostaServico(servico), menu: MENUS.proposta() } : perguntar('negocio');
  };
  const ofertaServico = () => (servico.agente ? { resposta: propostaServico(servico), menu: MENUS.proposta() }
    : { resposta: propostaServico(servico), pergunta: servico.pedir, menu: MENUS.descrever() });
  const quando = () => (sinais.prazoCurto ? { resposta: 'Ótimo!', passar: true } : perguntar('prazo', 'Ótimo!'));

  if (sinaisNovos.sairDaLista) return { resposta: 'Certo.' };
  if (sinaisNovos.semInteresse) return { resposta: 'Tudo bem, obrigado por avisar. Se mudar de ideia, é só chamar por aqui.' };
  if (toque === PESSOA || sinaisNovos.pediuHumano) return { resposta: 'Claro!', passar: true };

  if (respondeu(ultima, tela)) {
    if (tela === 'ramo') return nicho?.agente && !viuProposta ? oferta() : perguntar('agente', 'Certo, anotei.');
    if (tela === 'agente') return perguntar('atendimento', 'Entendi.');
    return { resposta: 'Obrigado, anotei tudo para a equipe montar a sua proposta.', passar: true };
  }
  if (CAMPOS[tela] && soPerguntouPreco(ultima) && !menu.insistiu) return { resposta: 'O valor depende do que o seu agente vai fazer. A equipe envia a proposta depois destas respostas.', pergunta: 'Pode me contar?', menu: { ...menu, insistiu: true } };

  if (toque === DIAGNOSTICO) return quando();
  if (toque === DUVIDA || toque === OUTRA) return perguntar('duvida');
  if (toque === DEPOIS) return { resposta: 'Sem problema! Quando quiser continuar, é só escrever por aqui.' };
  if (toque === SITES) return perguntar('servico');
  if (toque === OUTRAS) return perguntar('ramo', 'Certo! Vou fazer três perguntas rápidas para a equipe montar a sua proposta.');
  if (porTitulo(NICHOS, toque)) return oferta();
  if (porTitulo(SERVICOS, toque)) return ofertaServico();
  if (porTitulo(DUVIDAS, toque)) return { resposta: porTitulo(DUVIDAS, toque).resposta, pergunta: 'Posso ajudar em mais alguma coisa?', menu: MENUS.depois() };
  if ((tela === 'prazo' && !ehArquivo(ultima)) || porTitulo(MENUS.prazo().itens, toque)) return { resposta: 'Obrigado, anotei aqui.', passar: true };

  // Daqui para baixo, o cliente escreveu em vez de tocar.
  if (porPalavra(NICHOS, texto)) return oferta();
  if (sinaisNovos.pediuReuniao) return quando();
  const duvida = porPalavra(DUVIDAS, texto);
  if (duvida) return { resposta: duvida.resposta, pergunta: 'Posso ajudar em mais alguma coisa?', menu: MENUS.depois() };
  if (porPalavra(SERVICOS, texto)) return ofertaServico();
  if (PRECO.test(texto)) return nicho ? oferta() : perguntar('negocio', `${resumoPrecos()} Os outros projetos são sob orçamento.`);
  const sim = AFIRMA.test(texto.trim()) && texto.trim().length <= 20;
  if (sim && tela === 'proposta') return quando();
  // Voltou depois de uma pausa, por exemplo respondendo a um lembrete.
  if (retomando && (sim || /^(oi|ola|bom dia|boa tarde|boa noite)\b/.test(texto.trim()))) return oferta();
  if (/^(muito )?(obrigad|valeu|agradec)/.test(texto.trim())) return { resposta: 'Eu que agradeço! Quando quiser continuar, é só escrever por aqui.' };
  return null;
}

export async function atenderPorOpcoes({ historico, nome }) {
  const ultima = historico.findLastIndex((m) => m.autor !== 'cliente');
  const menu = historico[ultima]?.menu ?? null;
  const novas = historico.slice(ultima + 1).map((m) => m.texto);
  const primeira = !historico.some((m) => m.autor === 'ia');

  // Vale a escolha mais recente do cliente.
  const dados = { segmento: '', necessidade: '', atendimento: '' };
  let nicho = null;
  let servico = null;
  let tela = null;
  let continua = false; // o cliente respondeu à mesma pergunta em mais de uma mensagem
  const paraSinais = [];
  const sinaisDaConversa = {};
  for (const m of historico) {
    if (m.autor !== 'cliente') {
      tela = m.menu?.tela ?? null;
      continua = false;
      paraSinais.push(m);
      continue;
    }
    const aberta = respondeu(m.texto, tela);
    paraSinais.push(aberta && tela !== 'ramo' && !pedidoDireto(m) ? { ...m, texto: '' } : m);
    if (aberta) dados[CAMPOS[tela]] = continua ? `${dados[CAMPOS[tela]]} ${m.texto}` : m.texto;
    if (aberta && tela !== 'ramo') {
      continua = true;
      if (tela !== 'agente') sinaisDaConversa.pediuReuniao = true; // terminou as perguntas: quer uma proposta
      continue;
    }
    const titulo = tituloDe(m.texto);
    const n = porTitulo(NICHOS, titulo) ?? porPalavra(NICHOS, limpar(m.texto));
    const s = porTitulo(SERVICOS, titulo) ?? porPalavra(SERVICOS, limpar(m.texto));
    if (n) {
      nicho = n;
      servico = null;
      dados.segmento = n.titulo;
    } else if (aberta && !continua) nicho = null;
    else if (s && !porTitulo(DUVIDAS, titulo)) {
      servico = s;
      if (titulo) nicho = null;
    }
    continua = aberta;
  }
  const sinais = { ...lerSinais(paraSinais), ...sinaisDaConversa };
  const sinaisNovos = lerSinais(paraSinais.slice(ultima + 1));
  const viuProposta = historico.some((m) => m.menu?.tela === 'proposta');

  let r = decidir({ novas, menu, retomando: !primeira && !menu, viuProposta, sinais, sinaisNovos, nicho, servico });
  const arquivo = ehArquivo(novas.at(-1));
  if (!r && primeira && !arquivo) r = { resposta: '', pergunta: PERGUNTAS.negocio, menu: MENUS.negocio() };
  if (!r && menu?.insistiu) r = { resposta: 'Para não errar, prefiro que uma pessoa responda você.', passar: true };
  if (!r) {
    const aberta = !!CAMPOS[menu?.tela];
    const mesmo = aberta || menu?.itens?.length ? menu : MENUS.negocio();
    r = {
      resposta: arquivo ? 'Por aqui eu não consigo abrir áudio, imagem ou arquivo.' : 'Desculpe, não entendi.',
      pergunta: aberta ? 'Pode escrever para mim?' : 'Pode tocar em uma das opções?', menu: { ...mesmo, insistiu: true },
    };
  }
  const oi = primeira ? `Oi${nome ? `, ${nome.split(' ')[0]}` : ''}! Sou o Max, assistente virtual da Quantum Automação.` : '';
  return {
    resposta: [oi, r.resposta].filter(Boolean).join(r.resposta?.includes('\n') ? '\n\n' : ' '),
    pergunta: r.pergunta ?? '', sinais, menu: r.menu ?? null, passar: !!r.passar,
    dados: { ...dados, necessidade: dados.necessidade || servico?.titulo || '' },
  };
}
