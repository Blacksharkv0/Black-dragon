# Divine Authority — V0.5.2 (preparação do backend)
 
Status: código preparatório. **Não implantado e não conectado ao site.** O site GitHub Pages atual permanece uma demonstração local; FallenGod não é uma senha e não autoriza acesso real.

## Provedor
Supabase Auth + PostgreSQL. O site permanece no GitHub Pages. A conta real do mestre é identificada por UUID de Auth, nunca por apelido informado no navegador. A lista de mestres aceita apenas uma conta. A aplicação cliente futura usará somente URL do projeto e chave pública publishable/anon, nunca service_role.

## Configuração após conexão
1. Criar ou selecionar um projeto de desenvolvimento Supabase. Não aplicar em produção antes dos testes.
2. Configurar Auth (cadastro por convite recomendado, confirmação de e-mail e MFA para o mestre antes do uso oficial). Configurar redirecionamentos permitidos para o site.
3. Aplicar `supabase/migrations/202612010001_divine_authority.sql`.
4. Criar/convidar a conta do mestre no Auth. No SQL Editor administrativo, inserir o UUID confirmado em `public.bd_master(user_id)`. Não criar a autorização pelo frontend. Nome FallenGod é apenas o nome de exibição.
5. Convidar jogadores e vincular UUIDs às mesas em `bd_members`. Raem, Yara e Hira: Mesa 01; Esquila e Borbas: Mesa 02; Pllay, Yuki e Hira: Mesa 03. Confirmar se as duas entradas de Hira correspondem à mesma conta; as fichas continuam separadas por mesa.
6. Implementar cliente autenticado: validar sessão e consultar bd_master; abrir painel somente com autorização confirmada; listar memberships; carregar ficha, ledger, recibos e escolha da Matriz. Para enviar recompensa, gerar request_id estável por ação e reutilizar em tentativa repetida. Contadores de pontos vêm da soma das recompensas points. Notificações serão sincronizadas por consulta ao servidor, depois Realtime se habilitado.
7. Migrar dados locais somente após confirmação de proprietário e mesa; não importar recompensas locais como oficiais automaticamente. Manter backup.
8. Passar testes de permissões e integração antes de habilitar modo online; desativar a rota de demonstração administrativa no modo online e não permitir fallback local para operações protegidas.

## Testes obrigatórios (a executar em projeto de desenvolvimento)
- Sem sessão: nenhum dado BD disponível.
- Jogador A: lê apenas sua associação, ficha, recompensas, recibos e Matriz.
- Jogador B: não lê nem edita dados de A, mesmo enviando UUID conhecido.
- Hira: acesso a suas duas mesas, sem acesso a fichas alheias.
- Jogador não pode inserir mestre, criar associação, enviar recompensa, mudar emissor ou editar/excluir recompensas.
- Mestre confirmado consegue cadastrar associação e enviar recompensa; outra conta não, mesmo usando FallenGod.
- Chave duplicada falha; escolha sem chave falha; escolha de skill de árvore incorreta falha; segunda escolha falha; atualização/exclusão da escolha não permitida.
- Recibo só pode ser inserido pelo dono da recompensa; pontos não podem ser editados diretamente.
- Repetição de request_id não duplica recompensa. Cliente deve tratar conflito consultando registro existente.
- Validar saída, troca de conta, perda de conexão, persistência, duas abas e dois dispositivos.
- Executar análise de segurança Supabase e testes RLS com usuários reais de desenvolvimento.
 
## Escopo
Migração inicial de contas, mesas, identidade da ficha, recompensas, leitura e Matriz. Index, inventário definitivo, Codex, recursos de combate, dados de localização e progressão posterior continuam fora do backend nesta etapa. Não há armazenamento de segredos da campanha na versão estática. Nenhuma senha, token ou UUID real incluído.

Referências: https://supabase.com/docs/guides/database/postgres/row-level-security e https://supabase.com/docs/guides/auth/architecture .
