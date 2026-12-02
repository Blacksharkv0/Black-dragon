# Black Dragon V1.0 — The Awakening
Data: 02/12/2026

## Entrega
- Portal oficial como entrada principal; modo local preservado e identificado.
- Atlas e cartografia existentes preservados.
- Divine Connection em módulos: ficha, Matriz, Cristais e itens, recompensas e Codex.
- FallenGod em módulos: mesas e fichas, recompensas individuais e coletivas, Codex, mundo vivo, tesouraria e histórico.
- Navegação oficial integrada à interface do mundo, com sessão mantida em memória durante a navegação.
- Cristais como unidade monetária oficial; calendário original preservado.
- Layout compartilhado responsivo, navegação por módulos e suporte a movimento reduzido.

## Validação
- 17 tabelas públicas com RLS.
- Teste SQL transacional de vínculo, ficha, recompensa, Chave Matriz, despertar único, leitura e isolamento de Codex, publicação, preço regional, compra, venda, idempotência e histórico. Todos os registros temporários foram revertidos.
- Sintaxe dos scripts, IDs únicos, correspondência de abas e painéis, referências de CSS/JS e roteamento de abas em DOM simulado verificados.
- Não foi possível acessar o GitHub Pages pelo ambiente de teste. Login real, cadastro com e-mail, renderização mobile/desktop e fluxo completo no navegador ainda precisam de homologação.
- O advisor do Supabase aponta proteção de senhas vazadas desativada.

## Estado inicial e decisões
Uma conta mestre, três mesas e nenhum aventureiro vinculado na consulta de lançamento. Não foram criadas mercadorias, saldos iniciais ou conteúdos de campanha sem autorização. Dados locais não são migrados automaticamente. Itens de recompensas narrativas não equivalem a itens negociáveis; a concessão negociável fica na Tesouraria. O Trono ainda tem sua autenticação própria; a sessão do jogador não é compartilhada com ele.

## Roteiro de homologação
1. Abrir portal, autenticar FallenGod e conferir módulos.
2. Criar conta de jogador, confirmar e-mail, vincular à mesa.
3. Acessar jogador, salvar ficha, navegar Atlas → ficha sem perder sessão.
4. Conceder chave, verificar notificação e despertar; conferir a persistência.
5. Criar oferta e creditar Cristais em personagem de teste, comprar e revender.
6. Publicar missão para uma mesa e verificar acesso com conta de outra mesa.
7. Conferir em tela mobile e desktop. Não usar registros de campanha reais para testes destrutivos.
