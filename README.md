# Falcão Arquitetura – Ilhéus, Bahia

Site de apresentação do escritório: projetos, execuções e regularizações, com carrossel 3D de projetos, obras e desenhos, mapa, vídeos em tela cheia e botão de WhatsApp.

Site estático (HTML, CSS e JavaScript puros), sem instalação nem etapa de build.

## Estrutura

```
index.html        página principal (textos, seções e fotos)
css/style.css     visual (cores, carrossel, botões)
js/main.js        comportamentos (carrossel, galeria, WhatsApp, fundo)
images/
  hero.jpg        foto do topo da página
  fundo/          2 fotos de fundo que trocam na rolagem
  projetos/       carrossel "Projetos"
  obras/          carrossel "Obras"
  desenhos/       carrossel "Desenhos"
.nojekyll         avisa o GitHub Pages para servir os arquivos como estão
```

## Publicar no GitHub Pages

**Pelo navegador (sem linha de comando)**

1. Entre em github.com e clique em **New repository**. Dê um nome (por exemplo `falcao-arquitetura`), deixe **Public** e crie.
2. Em **Add file > Upload files**, arraste o **conteúdo** desta pasta (index.html, css, js, images e .nojekyll). Não envie o .zip, o GitHub não descompacta.
3. Clique em **Commit changes**.
4. Vá em **Settings > Pages**. Em **Source**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)**, e salve.
5. Em 1 a 2 minutos o site abre em `https://SEU-USUARIO.github.io/falcao-arquitetura/`.

**Pela linha de comando**

```
git init
git add .
git commit -m "Site Falcão Arquitetura"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/falcao-arquitetura.git
git push -u origin main
```

Depois ative o Pages como no passo 4.

Para usar um domínio próprio, em **Settings > Pages > Custom domain**.

## Como editar

- **WhatsApp:** em `js/main.js`, ajuste `WHATSAPP_NUMBER` (55 + DDD + número, só dígitos) e a mensagem inicial logo abaixo.
- **Textos, endereço, e-mail e YouTube:** em `index.html`.
- **Cores:** em `css/style.css`, procure as variáveis `--blue`, `--accent`, `--hero` e `--bg`. Há ajustes mais abaixo no arquivo, então use a busca pelo nome da variável.
- **Nova foto no carrossel:** coloque a imagem em `images/projetos/`, `images/obras/` ou `images/desenhos/` e copie um bloco `<figure class="shot" data-set="...">` do `index.html`, trocando o caminho, a legenda e o `data-set` (`projetos`, `obras` ou `desenhos`). A numeração e as abas se ajustam sozinhas. A aba só aparece quando o grupo tem fotos.
- **Nova aba/grupo:** além do bloco acima, inclua o nome em `order` e `lbl` no `js/main.js`.

## Antes de divulgar

- Algumas fotos mostram nomes de clientes nas fachadas (como Stocco, Pax Dominus e Primavera Center) e operários trabalhando. Confirme a autorização de uso de imagem.
- As pranchas da aba Desenhos tiveram os carimbos com dados pessoais (nomes, CPF, RG, endereço) cobertos ou recortados. Ainda aparecem o nome de uma rua e números de vizinhos em um dos desenhos.
- As fontes (Manrope e Orbitron) vêm do Google Fonts e exigem internet.

## Melhorias possíveis no GitHub Pages

- Mapa interativo do Google embutido na seção "Venha nos visitar" (hoje é um cartão que abre o Maps).
- Player do YouTube com os vídeos do canal e vídeos de execução de obra na seção em tela cheia.
