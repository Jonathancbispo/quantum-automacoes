# Max do site

Atendimento por opções do Quantum CRM: respostas prontas, sem IA e sem custo por resposta.

- `conhecimento.js`: preços, nichos, serviços e dúvidas. **Mudou preço ou acabaram as 5 vagas de lançamento? Mude aqui** (`LANCAMENTO_ATIVO`).
- `opcoes.js`: roteiro do Max (o que ele responde a cada toque ou mensagem). Igual ao `motor/opcoes.js` do Quantum CRM.
- `palavras.js`: o que o Max entende quando a pessoa escreve.
- `max-site.js`: no primeiro contato pergunta o nome da pessoa e o da empresa (vão no resumo do WhatsApp, fora do roteiro), depois liga o roteiro à janela de chat do site e, quando a conversa vai para a equipe, mostra o botão do WhatsApp com o resumo.

Classes novas do Tailwind usadas aqui exigem `npm run build:css` (o `tailwind.config.js` já lê esta pasta).
