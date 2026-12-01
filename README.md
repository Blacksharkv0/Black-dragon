# BLACK DRAGON — World System

## Ascension v0.2

Fluxo de entrada demonstrativo inspirado em interfaces de RPG: Link Start, seleção de campanha, mesa, seleção de mundo, inicialização automática e abertura do Atlas. Apenas Era do Dragão (H2V6G8) está disponível. Três cartões de mundos desconhecidos são placeholders visuais, não uma definição da cosmologia. A mesa é demonstrativa, sem usuários, credenciais, convites ou progresso compartilhado. Voltar a Mundos e Sair encerram a navegação local correspondente; não há autenticação ou autorização real.

Dois blocos JavaScript passaram por validação de sintaxe; sete verificações automatizadas do fluxo de entrada passaram em DOM simulado, incluindo cancelamento da inicialização e retorno à seleção de mundos. Revisão visual em navegador permanece pendente.

## Awakening v0.1.5

Visual rework do protótipo Genesis: Draconic Fantasy, Portão do Dragão, portais de acesso rápido, painel Mundo Vivo, navegação responsiva e redução de efeitos.

### Executar

Abra `index.html` ou sirva a pasta por HTTP (`python -m http.server 8000`). Para GitHub Pages, publique `main`, pasta `/ (root)`.

### Artes originais

As sete referências originais estão em `assets/`, em WebP otimizado para celular. `art-manifest.js` ativa o carregamento, com fallback visual se alguma imagem falhar. Banner na conexão e campanha; mural astral na seleção de mundos; mural do caos na inicialização; demais artes no lobby, inventário e biblioteca. O mapa continua provisório.

### Testes e limites

- Sintaxe JS validada; 14 rotas, atlas, zoom, salvamento de ficha, 700 rolagens e redução de efeitos testados em DOM simulado.
- Revisão visual em navegador ainda pendente: o ambiente de teste bloqueou a navegação local.
- Cartografia, calendário e ficha provisórios. Sem autenticação, banco de dados, permissões reais ou conteúdo privado.
- Não publique credenciais ou segredos de campanha neste repositório público.

### Roadmap

1. Genesis: fundação.
2. Awakening: identidade visual.
3. Ascension / Atlas: fluxo de entrada implementado; cartografia oficial e navegação regional pendentes.
4. Adventurer: fichas e inventário configuráveis.
5. Citadel: autenticação e autorização de mestre/jogador no servidor.
6. Chronicles: missões e calendário.
7. Abyss: descobertas e documentos protegidos.

## World Atlas v0.3

Mapa-múndi esquemático clicável, seis cartografias regionais WebP em assets/atlas, zoom de 100% a 400% e retorno ao mapa global. Ordem territorial oficial: Yggdrasil, Crepúsculo, Luz, Marcial, Desconhecido, Equilíbrio. H2V6G8 é dez vezes maior que a Terra; escala física e nomes adicionais das artes não são canônicos até validação. Pontos de interesse regionais clicáveis ficam para uma versão futura. Testes automatizados de navegação e zoom em DOM simulado; revisão visual Android pendente.
