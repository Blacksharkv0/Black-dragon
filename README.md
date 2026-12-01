# BLACK DRAGON — World System

## Genesis v0.1

Protótipo de plataforma para RPG, com lobby, Atlas Mundial, ficha experimental, catálogos e dados.

### Executar

Abra `index.html` em um navegador ou sirva a pasta por HTTP (`python -m http.server 8000`). Não há dependências de instalação. Para GitHub Pages, habilite a publicação da branch `main`, pasta `/ (root)`, nas configurações Pages do repositório.

### Limites atuais

- Geografia e regras da ficha provisórias.
- Ficha armazenada somente no navegador; não há autenticação, sincronização nem permissões reais.
- Arquivos Proibidos e Painel do Mestre são placeholders, sem dados secretos.
- Não publique dados privados, tokens, senhas ou segredos de campanha neste repositório.

### Roadmap

1. Genesis: lobby estático e navegação.
2. Atlas: cartografia oficial, zoom e navegação regional.
3. Adventurer: fichas configuráveis, inventário e progressão.
4. Citadel: autenticação e autorização de mestre/jogador no servidor, com Supabase e políticas RLS verificadas.
5. Chronicles: missões, calendário e registros de sessão.
6. Abyss: descobertas individuais e documentos com controle de acesso no servidor.

A migração para Next.js será avaliada antes de implementar os módulos conectados ao banco. Anime Fissure é um projeto separado.
