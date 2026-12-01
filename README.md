# BLACK DRAGON — World System

## Awakening v0.1.5

Visual rework do protótipo Genesis: Draconic Fantasy, Portão do Dragão, portais de acesso rápido, painel Mundo Vivo, navegação responsiva e redução de efeitos.

### Executar

Abra `index.html` ou sirva a pasta por HTTP (`python -m http.server 8000`). Para GitHub Pages, publique `main`, pasta `/ (root)`.

### Artes originais

O pacote local inclui sete referências fornecidas pelo mestre, convertidas para WebP. A versão GitHub contém um fallback SVG. Para ativar as imagens, adicione os arquivos `welcome.webp`, `astral.webp`, `chaos.webp`, `equipment.webp`, `relic.webp`, `parchment.webp`, `book.webp` em `assets/` e altere `art-manifest.js` para `window.BD_LOCAL_ART = true;`.

### Testes e limites

- Sintaxe JS validada; 14 rotas, atlas, zoom, salvamento de ficha, 700 rolagens e redução de efeitos testados em DOM simulado.
- Revisão visual em navegador ainda pendente: o ambiente de teste bloqueou a navegação local.
- Cartografia, calendário e ficha provisórios. Sem autenticação, banco de dados, permissões reais ou conteúdo privado.
- Não publique credenciais ou segredos de campanha neste repositório público.

### Roadmap

1. Genesis: fundação.
2. Awakening: identidade visual.
3. Atlas: cartografia oficial e navegação regional.
4. Adventurer: fichas e inventário configuráveis.
5. Citadel: autenticação e autorização de mestre/jogador no servidor.
6. Chronicles: missões e calendário.
7. Abyss: descobertas e documentos protegidos.
