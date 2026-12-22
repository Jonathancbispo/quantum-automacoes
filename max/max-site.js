// Max do site: atendimento por opções (respostas prontas, sem IA e sem custo por resposta).
// O roteiro vem do Quantum CRM: opcoes.js (o que o Max responde), conhecimento.js (preços, nichos e dúvidas)
// e palavras.js (o que o Max entende quando a pessoa escreve). Mudou preço? Mude em conhecimento.js.
// Este arquivo só liga o roteiro à janela de chat do site e manda o resumo para o WhatsApp no fim.
import { NICHOS } from './conhecimento.js';
import { atenderPorOpcoes } from './opcoes.js';

const WHATSAPP = '5511994617479';
// Vídeo de demonstração (pasta agentes/) para os nichos que têm um.
const VIDEOS = { salao: '01-salao-de-beleza', barbearia: '02-barbearia', clinica: '03-clinica', pet: '04-pet-shop', oficina: '09-oficina-mecanica' };

const estado = { iniciado: false, historico: [], dados: null, projeto: '', origem: '', encerrada: false, ocupado: false,
  // Primeiro contato: antes do roteiro, o Max pergunta o nome da pessoa e o da empresa.
  nome: '', empresa: '', etapa: '', primeira: null };
const APRESENTACAO = 'Oi! Sou o Max, assistente virtual da Quantum Automação.';
const PEDIR_NOME = 'Antes de começar, qual é o seu nome?';
const pedirEmpresa = (nome) => `Prazer, ${nome}! E qual é o nome da sua empresa?`;
const primeiroNome = (t) => t.trim().split(/\s+/)[0].replace(/^./, (c) => c.toUpperCase());

// Origem do visitante (anúncio, Instagram etc.), lida dos parâmetros UTM do link
try {
  const p = new URLSearchParams(location.search);
  estado.origem = [p.get('utm_source'), p.get('utm_campaign')].filter(Boolean).join(' / ').slice(0, 80);
} catch (e) { /* sem origem */ }

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const formatar = (t) => esc(t).replace(/R\$ /g, () => 'R$&nbsp;').replace(/\n/g, '<br/>');

function balao(autor, html) {
  const box = $('max-messages');
  const wrap = document.createElement('div');
  if (autor === 'max') {
    wrap.className = 'flex items-start gap-2.5';
    wrap.innerHTML = `
      <div class="w-7 h-7 rounded-xl bg-[#1a0d36] border border-[#a78bfa]/40 flex items-center justify-center shrink-0 mt-0.5">
        <img src="./logo-shield.png" alt="" class="w-5 h-5 object-contain" />
      </div>
      <div class="bg-[#180d32] border border-[#8b5cf6]/30 text-slate-100 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[85%] leading-relaxed shadow-md">${html}</div>`;
  } else {
    wrap.className = 'flex justify-end';
    wrap.innerHTML = `<div class="bg-gradient-to-r from-[#7c3aed] to-[#5b21b6] border border-[#a78bfa]/40 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[82%] leading-relaxed shadow-md">${esc(html)}</div>`;
  }
  box.appendChild(wrap);
  // A resposta do Max aparece do começo, para a pessoa ler a proposta inteira.
  box.scrollTop = autor === 'max' ? Math.max(0, wrap.offsetTop - box.offsetTop - 8) : box.scrollHeight;
}

function digitando() {
  const box = $('max-messages');
  const wrap = document.createElement('div');
  wrap.className = 'flex items-center gap-2.5';
  wrap.innerHTML = `
    <div class="w-7 h-7 rounded-xl bg-[#1a0d36] border border-[#a78bfa]/40 flex items-center justify-center shrink-0">
      <img src="./logo-shield.png" alt="" class="w-5 h-5 object-contain" />
    </div>
    <div class="bg-[#180d32] border border-[#8b5cf6]/25 text-[#c4b5fd] rounded-2xl px-4 py-2.5 text-xs flex items-center gap-1.5">
      <span class="w-1.5 h-1.5 rounded-full bg-[#FFD700] animate-bounce"></span>
      <span class="w-1.5 h-1.5 rounded-full bg-[#a78bfa] animate-bounce" style="animation-delay:0.15s"></span>
      <span class="w-1.5 h-1.5 rounded-full bg-[#38bdf8] animate-bounce" style="animation-delay:0.3s"></span>
      <span class="ml-1 text-[11px] text-slate-400">Max está digitando...</span>
    </div>`;
  box.appendChild(wrap);
  box.scrollTop = box.scrollHeight;
  return () => wrap.remove();
}

function opcoes(itens) {
  const bar = $('max-quick-options');
  bar.replaceChildren();
  bar.classList.toggle('hidden', !itens.length);
  for (const i of itens) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'text-left text-[11px] font-medium px-3 py-1.5 rounded-xl bg-[#1d103b] hover:bg-[#6B2FBE] text-[#e2e8f0] hover:text-white border border-[#8b5cf6]/35 hover:border-[#FFD700]/60 transition cursor-pointer';
    b.textContent = i.titulo;
    if (i.descricao) {
      const s = document.createElement('span');
      s.className = 'block text-[10px] text-slate-400 font-normal';
      s.textContent = i.descricao;
      b.append(s);
    }
    b.addEventListener('click', () => enviar(i.titulo));
    bar.append(b);
  }
}

function demo(segmento) {
  const n = NICHOS.find((x) => x.titulo === segmento);
  const v = n && VIDEOS[n.id];
  if (!v) return '';
  return `<div class="mt-3 rounded-xl overflow-hidden border border-[#a78bfa]/40 bg-[#070412]">
    <video controls playsinline preload="none" poster="./agentes/${v}.jpg" style="display:block;width:100%;max-height:300px;background:#070412" aria-label="Demonstração do agente">
      <source src="./agentes/${v}.mp4" type="video/mp4"></video></div>`;
}

function resumoWhatsApp() {
  const d = estado.dados || {};
  const linhas = [];
  if (estado.nome) linhas.push(`• *Nome:* ${estado.nome}`);
  if (estado.empresa) linhas.push(`• *Empresa:* ${estado.empresa}`);
  if (d.segmento) linhas.push(`• *Negócio:* ${d.segmento}`);
  if (d.necessidade) linhas.push(`• *O que precisa:* ${d.necessidade}`);
  if (d.atendimento) linhas.push(`• *Como quer o atendimento:* ${d.atendimento}`);
  if (estado.projeto) linhas.push(`• *Projeto de interesse:* ${estado.projeto}`);
  const escolhas = estado.historico.filter((m) => m.autor === 'cliente' && !m.oculta).map((m) => m.texto).slice(-6);
  if (escolhas.length) linhas.push(`• *Respostas no chat:* ${escolhas.join(' / ')}`);
  if (estado.origem) linhas.push(`• *Origem:* ${estado.origem}`);
  const texto = `Olá, Quantum Automação! Conversei com o Max no site e quero continuar o atendimento.\n\n${linhas.join('\n')}`.slice(0, 1800);
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  return `<div class="mt-3 p-3 rounded-xl bg-[#110824] border border-[#FFD700]/40 space-y-2">
    <div class="text-[11px] font-mono uppercase tracking-wider text-[#FFD700] font-bold">📋 Seu resumo (vai junto no WhatsApp):</div>
    <div class="text-xs text-slate-300">${linhas.map((l) => esc(l.replace(/\*/g, ''))).join('<br/>') || 'Conversa com o Max no site.'}</div>
    <a href="${url}" target="_blank" rel="noopener noreferrer" class="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFD700] to-[#FFC200] text-[#0A0A0A] font-extrabold text-xs shadow-lg hover:scale-[1.02] transition">
      <span>💬 Continuar no WhatsApp com a Quantum</span></a></div>`;
}

// Coleta o nome e a empresa. Essas respostas não entram no roteiro, só no resumo do WhatsApp.
async function identificar(texto) {
  estado.ocupado = true;
  balao('cliente', texto);
  opcoes([]);
  const parar = digitando();
  await new Promise((ok) => setTimeout(ok, 550));
  parar();
  estado.ocupado = false;
  if (estado.etapa === 'nome') {
    estado.nome = texto.slice(0, 80);
    estado.etapa = 'empresa';
    balao('max', formatar(pedirEmpresa(primeiroNome(texto))));
    return;
  }
  estado.empresa = texto.slice(0, 80);
  estado.etapa = '';
  const { texto: primeira, oculta } = estado.primeira;
  estado.primeira = null;
  enviar(primeira, { oculta, jaMostrada: true, jaApresentado: true });
}

async function enviar(texto, { oculta = false, jaMostrada = false, jaApresentado = false } = {}) {
  if (estado.ocupado || estado.encerrada || !texto) return;
  estado.ocupado = true;
  if (!oculta && !jaMostrada) balao('cliente', texto);
  estado.historico.push({ autor: 'cliente', texto, oculta });
  opcoes([]);
  const parar = digitando();
  let r;
  try {
    r = await atenderPorOpcoes({ historico: estado.historico, nome: '' });
  } catch (e) {
    r = { resposta: 'Desculpe, tive um problema aqui.', pergunta: '', menu: null, passar: true, dados: estado.dados };
  }
  await new Promise((ok) => setTimeout(ok, 550));
  parar();
  estado.dados = r.dados || estado.dados;
  // O Max já se apresentou ao pedir o nome: troca a saudação do roteiro por um agradecimento.
  if (jaApresentado) r.resposta = `Obrigado, ${primeiroNome(estado.nome)}! ${r.resposta.replace(/^Oi[^!]*! Sou o Max, assistente virtual da Quantum Automação\.\s*/, '')}`.trim();
  const texto2 = [r.resposta, r.pergunta].filter(Boolean).join('\n\n');
  estado.historico.push({ autor: 'ia', texto: texto2, menu: r.menu });
  let html = formatar(texto2);
  if (r.menu?.tela === 'proposta') html += demo(estado.dados?.segmento);
  if (r.passar) {
    estado.encerrada = true;
    html += `<br/><br/>Uma pessoa da equipe continua com você pelo WhatsApp. O resumo da conversa vai junto:${resumoWhatsApp()}`;
  }
  balao('max', html);
  opcoes(r.passar ? [] : (r.menu?.itens || []));
  estado.ocupado = false;
}

function comecar() {
  estado.iniciado = true;
  const texto = estado.projeto ? `Tenho interesse em um sistema parecido com: ${estado.projeto}` : 'Oi';
  // Já sabe o nome e a empresa (por exemplo, depois de recomeçar): segue direto para o roteiro.
  if (estado.nome && estado.empresa) { enviar(texto, { oculta: !estado.projeto }); return; }
  if (estado.projeto) balao('cliente', texto);
  estado.primeira = { texto, oculta: !estado.projeto };
  estado.etapa = 'nome';
  balao('max', formatar(`${APRESENTACAO} ${PEDIR_NOME}`));
  if (matchMedia('(pointer: fine)').matches) setTimeout(() => $('max-input')?.focus(), 200);
}

function openMaxChat() {
  $('max-welcome-bubble')?.classList.add('hidden');
  $('max-launcher-wrap').classList.add('hidden');
  const win = $('max-chat-window');
  win.classList.remove('hidden');
  win.classList.add('flex');
  if (!estado.iniciado) comecar();
  if (matchMedia('(pointer: fine)').matches) setTimeout(() => $('max-input')?.focus(), 200);
}
function closeMaxChat() {
  const win = $('max-chat-window');
  win.classList.add('hidden');
  win.classList.remove('flex');
  $('max-launcher-wrap').classList.remove('hidden');
}
function toggleMaxChat() {
  if ($('max-chat-window').classList.contains('hidden')) openMaxChat();
  else closeMaxChat();
}
function resetMaxChat() {
  Object.assign(estado, { historico: [], dados: null, encerrada: false, ocupado: false, etapa: '', primeira: null });
  $('max-messages').replaceChildren();
  opcoes([]);
  comecar();
}
function openMaxForProject(titulo) {
  if (!estado.iniciado) { estado.projeto = titulo; openMaxChat(); return; }
  estado.projeto = titulo;
  openMaxChat();
  if (estado.etapa) { estado.primeira = { texto: `Tenho interesse em um sistema parecido com: ${titulo}`, oculta: false }; return; }
  if (estado.encerrada) resetMaxChat();
  else enviar(`Tenho interesse em um sistema parecido com: ${titulo}`);
}
function handleMaxUserSubmit(e) {
  e.preventDefault();
  const inp = $('max-input');
  const t = inp.value.trim();
  if (!t) return;
  inp.value = '';
  if (estado.etapa) { if (!estado.ocupado) identificar(t); return; }
  if (estado.encerrada) { balao('cliente', t); balao('max', `Para continuar, fale com a equipe no WhatsApp ou toque em ↺ para recomeçar.${resumoWhatsApp()}`); return; }
  enviar(t.slice(0, 1000));
}

Object.assign(window, { openMaxChat, closeMaxChat, toggleMaxChat, resetMaxChat, openMaxForProject, handleMaxUserSubmit });
