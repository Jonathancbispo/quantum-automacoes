// O que o Max pode afirmar sobre a Quantum. Fonte: quantumautomacao.com.br, lido em 21/12/2026.
// Mudou preço ou prazo no site? Mude aqui também: a IA só fala o que está neste arquivo.
export const PRECOS = [
  {
    id: 'agendamento', nome: 'Agente de agendamento', faz: 'marca o horário na agenda, confirma o atendimento e lembra o cliente',
    lancamento: { implantacao: 2900, mensal: 690 }, normal: { implantacao: 3900, mensal: 890 },
  },
  {
    id: 'orcamento', nome: 'Agente de orçamento', faz: 'atende pelo WhatsApp, faz as perguntas certas e entrega o pedido de orçamento organizado',
    lancamento: { implantacao: 1900, mensal: 490 }, normal: { implantacao: 2700, mensal: 690 },
  },
];
// Troque para false quando as 5 vagas de lançamento acabarem.
export const LANCAMENTO_ATIVO = true;

// agente: o de preço fechado que atende o nicho (id em PRECOS). Só esses aparecem na lista do WhatsApp.
// Sem agente, o cliente passa por "Outras opções" e a equipe dá o valor. O site não publica preço para os quatro últimos.
export const NICHOS = [
  { id: 'salao', titulo: 'Salão de beleza', nome: 'salão de beleza', chamada: 'Horário cancelado vira horário vendido', agente: 'agendamento', palavras: /\bsalao\b|cabelei|manicure|estetica/, faz: ['Marca e remarca a qualquer hora', 'Lembrete com confirmação', 'Encaixe pela lista de espera', 'Chama de volta quem sumiu'] },
  { id: 'barbearia', titulo: 'Barbearia', nome: 'barbearia', chamada: 'Lembra o próximo corte antes do cliente', agente: 'agendamento', palavras: /barbearia|barbeiro/, faz: ['Agenda por barbeiro', 'Lembrete do próximo corte', 'Plano mensal de cortes', 'Confirmação automática'] },
  { id: 'clinica', titulo: 'Clínica', nome: 'clínica', chamada: 'Consultas confirmadas sem a recepção ligar', agente: 'agendamento', palavras: /clinica|consultorio|dentista|medic[oa]\b/, faz: ['Confirma e remarca consultas', 'Pré-cadastro e convênio', 'Dados de saúde protegidos', 'Nunca dá orientação clínica'] },
  { id: 'pet', titulo: 'Pet shop', nome: 'pet shop', chamada: 'Aviso de pet pronto e próximo banho marcado', agente: 'agendamento', palavras: /pet ?shop|banho e tosa/, faz: ['Agenda banho e tosa', 'Aviso de pet pronto', 'Lembrete do próximo banho', 'Preço por porte na hora'] },
  { id: 'oficina', titulo: 'Oficina mecânica', nome: 'oficina mecânica', chamada: 'O agente responde, o mecânico trabalha', agente: 'agendamento', palavras: /oficina|mecanic/, faz: ['Status do serviço na hora', 'Aviso de carro pronto', 'Lembrete de revisão', 'Orçamento aprovado pela equipe'] },
  { id: 'adega', titulo: 'Adega', nome: 'adega', chamada: 'O pedido entra mesmo com a equipe ocupada', palavras: /\badega\b/, faz: ['Cardápio ligado ao estoque', 'Confirma a maioridade', 'Taxa de entrega por bairro', 'Pedido direto para a equipe'] },
  { id: 'restaurante', titulo: 'Restaurante', nome: 'restaurante ou lanchonete', chamada: 'Pedido no seu canal, sem comissão de aplicativo', palavras: /restaurante|lanchonete|pizzaria|hamburgueria/, faz: ['Cardápio do dia no WhatsApp', 'Pedido completo, sem erro', 'Aviso de saída para entrega', 'Canal próprio'] },
  { id: 'roupas', titulo: 'Loja de roupas', nome: 'loja de roupas', chamada: '“Tem no M?” respondido em segundos', palavras: /lojas? de roupas?|\bmoda\b|boutique/, faz: ['Consulta tamanho e cor', 'Reserva a peça', 'Avisa quando a reposição chega', 'Explica a política de troca'] },
  { id: 'contabilidade', titulo: 'Contabilidade', nome: 'escritório de contabilidade', chamada: 'Documentos do mês antes do prazo', palavras: /contabil|contador/, faz: ['Lista do que falta por cliente', 'Lembretes até o prazo', 'Guias entregues com confirmação', 'Dúvidas comuns respondidas 24 horas'] },
];

export const SERVICOS = [
  { titulo: 'Agente de agendamento', chamada: 'Para qualquer negócio com agenda', agente: 'agendamento', palavras: /agendamento/ },
  { titulo: 'Agente de orçamento', chamada: 'Organiza os pedidos de orçamento', agente: 'orcamento', naLista: true, palavras: /agente de orcamento|pedidos? de orcamento/ },
  { titulo: 'Site + agente', chamada: 'O site e o agente trabalhando juntos', palavras: /pacote/, sobre: 'No pacote, criamos o site do seu negócio e o agente que marca horários pelo WhatsApp.', pedir: 'Conte em uma mensagem qual é o seu ramo e se você já tem site.' },
  { titulo: 'Site', chamada: 'Leva o cliente direto para o seu WhatsApp', palavras: /\bsites?\b|pagina na internet|landing/, sobre: 'Criamos sites que mostram o seu trabalho, funcionam bem no celular e levam o cliente para o seu WhatsApp.', pedir: 'Conte em uma mensagem qual é o seu ramo e o que o site precisa fazer.' },
  { titulo: 'Sistema sob medida', chamada: 'No lugar de planilhas e anotações', palavras: /sistema|software|aplicativo|\bapp\b/, sobre: 'Desenvolvemos sistemas para a rotina da sua empresa, com cadastro, controle e histórico em um só lugar.', pedir: 'Conte em uma mensagem o que você controla hoje e quem vai usar.' },
  { titulo: 'Painel de indicadores', chamada: 'Os números da empresa em um só lugar', palavras: /painel|dashboard|indicador/, sobre: 'Montamos painéis que juntam os números da empresa e se atualizam sozinhos.', pedir: 'Conte em uma mensagem quais números você quer acompanhar e onde eles estão hoje.' },
  { titulo: 'Automação de processos', chamada: 'Notas, cobranças, relatórios e cópias', palavras: /automa(cao|tizar)|planilha|notas? fisca|cobranca|repetitiv/, sobre: 'Automatizamos tarefas repetitivas, como conferência de notas, cobrança de fornecedores e relatórios.', pedir: 'Conte em uma mensagem qual tarefa toma mais tempo e como ela é feita hoje.' },
];

export const DUVIDAS = [
  { titulo: 'Como funciona', palavras: /como (que )?funciona/, resposta: 'Começa com um diagnóstico gratuito, online, de cerca de 30 minutos. Em até 48 horas depois dele, você recebe a proposta com escopo, prazo e valor fechado. Depois da entrega, acompanhamos, ajustamos e treinamos a sua equipe.' },
  { titulo: 'Prazo de entrega', palavras: /quanto tempo|demora|fica pronto|prazo/, resposta: 'A maioria dos projetos fica pronta entre 2 e 6 semanas. Um agente de atendimento simples pode ficar pronto antes.' },
  { titulo: 'Integração com sistemas', palavras: /integra|conecta|\berp\b|\bcrm\b/, resposta: 'Na maioria dos casos, conectamos com WhatsApp, e-mail, planilhas, ERP e CRM que você já usa. O diagnóstico confirma como.' },
  { titulo: 'Segurança dos dados', palavras: /lgpd|segur[oa]s?\b|seguranca|privacidade/, resposta: 'Os projetos seguem a LGPD, com acesso controlado.' },
  { titulo: 'Onde a Quantum atende', palavras: /onde (voces )?(fica|atend)|que cidade|presencial/, resposta: 'Atendemos 100% online, em todo o Brasil.' },
];

const reais = (v) => `R$ ${v.toLocaleString('pt-BR')}`;
const valor = ({ implantacao, mensal }) => `${reais(implantacao)} de implantação + ${reais(mensal)} por mês`;

export function resumoPrecos(lancamento = LANCAMENTO_ATIVO) {
  const itens = PRECOS.map((p) => `${p.nome}: ${valor(lancamento ? p.lancamento : p.normal)}.`).join(' ');
  return lancamento ? `${itens} É o preço de lançamento, para as 5 primeiras empresas.` : itens;
}

export function fatosQuantum(lancamento = LANCAMENTO_ATIVO) {
  const tabela = PRECOS.map((p) => `- ${p.nome} (${p.faz}): ${lancamento
    ? `${valor(p.lancamento)} no preço de lançamento, para as 5 primeiras empresas; depois, ${valor(p.normal)}`
    : valor(p.normal)}.`).join('\n');
  return `PREÇOS
${tabela}
- Sob orçamento: agente específico para a demanda do cliente, site, pacote site + agente, sistema sob medida, painel de indicadores e automação de processos.
${lancamento ? '- Você não sabe quantas vagas de lançamento restam. Quem confirma é a equipe.\n' : ''}
COMO FUNCIONA
- Diagnóstico gratuito: conversa online de cerca de 30 minutos, sem compromisso.
- Proposta com escopo, prazo e valor fechado em até 48 horas depois do diagnóstico.
- Implantação de 2 a 6 semanas na maioria dos projetos; um agente de atendimento simples pode ficar pronto antes.
- Depois da entrega: acompanhamento contínuo, ajustes e treinamento da equipe.
- Atendimento 100% online, em todo o Brasil. Equipe de segunda a sexta, das 9h às 18h. O Max responde 24 horas.
- Integra com WhatsApp, e-mail, planilhas, ERPs, CRMs e outros sistemas na maioria dos casos. O diagnóstico confirma como conectar.
- Os projetos seguem a LGPD, com acesso controlado.

O QUE O AGENTE FAZ POR SEGMENTO
${NICHOS.map((n) => `- ${n.titulo}: ${n.faz.join('; ')}.`).join('\n')}

OUTRAS SOLUÇÕES
- Conferência de documentos: cruza notas fiscais, pedidos de compra, reembolsos e relatórios e aponta o que não bate.
- Sistemas e painéis sob medida, no lugar de planilhas soltas.
- Automação de tarefas repetitivas: cobrança de fornecedores, relatórios, cópia de dados entre sistemas.`;
}

function precoDe(agente, lancamento) {
  const p = PRECOS.find((x) => x.id === agente);
  return lancamento
    ? `Valor de lançamento, para as 5 primeiras empresas: ${valor(p.lancamento)}.\nDepois das 5 vagas: ${valor(p.normal)}.`
    : `Valor: ${valor(p.normal)}.`;
}
const PRIMEIRO_PASSO = 'O primeiro passo é um diagnóstico gratuito, online, de cerca de 30 minutos.';

// A proposta pronta dos nichos com preço fechado.
export function propostaNicho(nicho, lancamento = LANCAMENTO_ATIVO) {
  const agente = PRECOS.find((p) => p.id === nicho.agente);
  const itens = nicho.faz.map((f) => `• ${f}`).join('\n');
  return `${agente.nome} para ${nicho.nome}:\n${itens}\n\n${precoDe(nicho.agente, lancamento)}\n\n${PRIMEIRO_PASSO}`;
}
export function propostaServico(servico, lancamento = LANCAMENTO_ATIVO) {
  if (!servico.agente) return `${servico.sobre} O valor é sob orçamento, e quem faz é a equipe.`;
  const p = PRECOS.find((x) => x.id === servico.agente);
  return `${p.nome}: ${p.faz}.\n\n${precoDe(p.id, lancamento)}\n\n${PRIMEIRO_PASSO}`;
}
