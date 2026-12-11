# Falcão Arquitetura – Ilhéus, Bahia

Site de apresentação do escritório: projetos, execuções e regularizações, com carrossel 3D de projetos, obras e desenhos, mapa, tela de vídeos do YouTube e botão de WhatsApp.

Site estático (HTML, CSS e JavaScript puros). A única automação é a lista de fotos, que se atualiza sozinha.

## Para colocar uma foto nova no carrossel

1. Salve a imagem (JPG, PNG, WebP, AVIF ou GIF) em uma destas pastas:
   - `images/projetos/` aba **Projetos**
   - `images/obras/` aba **Obras**
   - `images/desenhos/` aba **Desenhos**
2. Envie para o GitHub (**Add file > Upload files > Commit changes**).
3. Em cerca de 1 minuto o site atualiza sozinho. O andamento aparece na aba **Actions**.

Não é preciso mexer em nenhum código. Para apagar uma foto, exclua o arquivo da pasta.

**O nome do arquivo vira a legenda:**

| Nome do arquivo | Categoria | Legenda |
|---|---|---|
| `Residencial - Casa com piscina.jpg` | Residencial | Casa com piscina |
| `Casa com piscina.jpg` | Projeto (padrão da pasta) | Casa com piscina |
| `05 Residencial - Casa com piscina.jpg` | Residencial | Casa com piscina |

- Um número no começo (`05 `) só define a ordem e não aparece. Sem número, a foto vai para o fim da lista da aba.
- Pode usar acentos e espaços. Evite as barras `/ \` e os sinais `: * ? " < > |`.
- Para a foto carregar rápido, prefira imagens com até 1600 px de largura e menos de 400 KB.

## Estrutura

```
index.html                 página principal (textos e seções)
css/style.css              visual (cores, carrossel, botões)
js/main.js                 comportamentos (carrossel, galeria, WhatsApp, fundo)
images/
  manifest.js              lista das fotos (gerada sozinha, não edite)
  hero.jpg                 foto do topo
  fundo/                   2 fotos de fundo que trocam na rolagem
  projetos/  obras/  desenhos/   fotos dos carrosséis
tools/gerar-manifesto.py   gera a lista de fotos a partir das pastas
.github/workflows/publicar.yml   publica o site e atualiza a lista a cada envio
```

## Publicar no GitHub Pages

1. Entre em github.com e clique em **New repository**. Dê um nome (por exemplo `falcao-arquitetura`), deixe **Public** e crie.
2. Em **Add file > Upload files**, arraste o **conteúdo** desta pasta (index.html, css, js, images, tools e a pasta oculta `.github`). Não envie o .zip, o GitHub não descompacta.
   Se o seu sistema não mostra a pasta `.github` (pastas com ponto no nome ficam ocultas), ative "mostrar arquivos ocultos" ou use a linha de comando abaixo.
3. Vá em **Settings > Pages** e, em **Source**, escolha **GitHub Actions**. Esta etapa é obrigatória: é ela que atualiza a lista de fotos sozinha. Não use "Deploy from a branch".
4. Abra a aba **Actions**, espere a execução "Publicar site" ficar verde e abra o endereço mostrado, `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.
   Se a primeira execução tiver ficado vermelha (ela roda antes de você ativar o passo 3), abra-a e clique em **Re-run all jobs**.

**Pela linha de comando:**

```
git init
git add .
git commit -m "Site Falcão Arquitetura"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/falcao-arquitetura.git
git push -u origin main
```

Depois faça o passo 3. Para usar um domínio próprio, vá em **Settings > Pages > Custom domain**.

## Como editar

- **WhatsApp:** em `js/main.js`, ajuste `WHATSAPP_NUMBER` (55 + DDD + número, só dígitos) e a mensagem logo abaixo.
- **Textos, endereço, e-mail e YouTube:** em `index.html`.
- **Cores:** em `css/style.css`, parte 1 (variáveis `--blue`, `--accent`, `--hero`...).
- **Ver o site no seu computador:** abra o `index.html` no navegador. Depois de incluir fotos, rode `python3 tools/gerar-manifesto.py` para atualizar a lista (no GitHub isso é automático).
- **Outro grupo de fotos (além de projetos, obras e desenhos):** crie a pasta em `images/` e inclua o nome em `GRUPOS` no `tools/gerar-manifesto.py` e em `GROUPS` e `LABELS` no `js/main.js`.

## Como o código está organizado

Cada arquivo tem um índice no topo e comentários em cada etapa.

- **index.html:** uma seção por bloco do site, cada uma com um comentário `<!-- ===== NOME ===== -->`.
- **css/style.css:** 21 partes numeradas (cores, base, botões, cabeçalho, carrossel, mapa, celular...).
- **js/main.js:** 8 partes numeradas (WhatsApp, fotos, foto ampliada, carrossel 3D, fundo, animações, projetos em movimento...).

## Antes de divulgar

- Algumas fotos mostram nomes de clientes nas fachadas (como Stocco, Pax Dominus e Primavera Center) e operários trabalhando. Confirme a autorização de uso de imagem.
- As pranchas da aba Desenhos tiveram os carimbos com dados pessoais (nomes, CPF, RG, endereço) cobertos ou recortados. Ainda aparecem o nome de uma rua e números de vizinhos em um dos desenhos. Ao incluir novos desenhos, cubra esses dados antes.
- As fontes (Manrope e Orbitron) vêm do Google Fonts e exigem internet.
