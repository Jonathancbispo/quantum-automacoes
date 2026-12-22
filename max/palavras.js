// Lê sinais de compra por palavras-chave, sem IA.
export const limpar = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const AFIRMA = /^(sim|quero|pode ser|pode|claro|bora|vamos|ok|beleza|com certeza|gostaria)\b/;

export function lerSinais(historico) {
  const s = {
    pediuReuniao: false, perguntouPreco: false, prazoCurto: false, decisor: false, orcamento: false,
    semInteresse: false, pediuHumano: false, sairDaLista: false,
  };
  let anteriorDaIA = '';
  for (const m of historico) {
    if (m.autor !== 'cliente') {
      anteriorDaIA = m.autor === 'ia' ? limpar(m.texto) : '';
      continue;
    }
    const t = limpar(m.texto).trim();
    const recusa = /\bnao (quero|posso|preciso|vou|precisa)\b[^.?!]*(diagnostic|reuniao|proposta|orcamento|demo)/.test(t);
    const pediu = !recusa && (/\b(quero|pode|podemos|gostaria|vamos|manda|mandar|me passa|solicitar|marcar|agendar|fazer)\b[^.?!]*\b(diagnostico|reuniao|proposta|orcamento|demonstracao|demo)\b/.test(t)
      || /\b(marcar|agendar)\b[^.?!]*\b(conversa|com voces)\b/.test(t)
      || (AFIRMA.test(t) && /diagnostico gratuito\?/.test(anteriorDaIA)));
    if (pediu) Object.assign(s, { pediuReuniao: true, semInteresse: false });
    if (/quanto (custa|fica|sai|cobra|seria|e que)|\bprecos?\b|\bvalor(es)?\b|mensalidade|parcel/.test(t)) s.perguntouPreco = true;
    const dias = t.match(/em (?:ate )?(\d+) dias/);
    if (/sem pressa|nao (tenho|temos|ha|tem) (pressa|urgencia)/.test(t)) s.prazoCurto = false;
    else if (/urgente|quanto antes|mais rapido possivel|(essa|esta|proxima) semana|semana que vem|(este|esse) mes|fim do mes/.test(t) || (dias && +dias[1] <= 30)) s.prazoCurto = true;
    if (/sou (o |a )?(dono|dona|proprietari|soci|gerente|diretor|responsavel)|\bminha (empresa|loja|oficina|clinica|barbearia|adega|imobiliaria)|\bmeu (salao|restaurante|pet ?shop|escritorio|negocio)|eu (mesmo )?(que )?decido/.test(t)) s.decisor = true;
    if (/r\$ ?\d|\b\d+ ?(mil|reais)\b|posso investir|investir ate|\bverba\b/.test(t)) s.orcamento = true;
    if (/nao tenho interesse|nao quero mais|desisti|ja (contratei|fechei) com outr/.test(t)) s.semInteresse = true;
    if (/falar com (uma |um |algum )?(pessoa|humano|atendente|alguem|vendedor|consultor)|pessoa de verdade|me liga/.test(t)) s.pediuHumano = true;
    if (/^(sair|parar|pare|stop)[.!]?$|nao quero (mais )?receber|me tira da lista|remov\w+ (o )?meu (numero|contato)|par[ea]m? de (mandar|enviar)/.test(t)) s.sairDaLista = true;
  }
  return s;
}
