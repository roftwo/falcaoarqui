# Falcão Arquitetura – Ilhéus, Bahia

Site de apresentação do escritório: projetos, execuções e regularizações, com carrossel 3D de projetos, obras e desenhos, mapa, tela de vídeos do YouTube e botão de WhatsApp.

Site estático (HTML, CSS e JavaScript puros). A única automação é a lista de fotos, que se atualiza sozinha.

## Envio rápido (resumo)

1. Descompacte o .zip. Dentro há a pasta `falcao-arquitetura` com `index.html`, `css`, `js`, `images`, `tools`, `.github` e `publicar.yml`.
2. No GitHub, crie um repositório **público** e use **Add file > Upload files** para enviar **o conteúdo da pasta** (não o .zip). São cerca de 60 arquivos, abaixo do limite de 100 por envio.
3. Em **Settings > Pages > Source**, escolha **GitHub Actions**.
4. Na aba **Actions**, rode **Publicar site** (**Run workflow**) e espere ficar verde.
5. Abra `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

O passo a passo completo e o que fazer se algo falhar estão mais abaixo.

## Para colocar uma foto nova no carrossel

1. Salve a imagem (JPG, PNG, WebP, AVIF ou GIF) em uma destas pastas:
   - `images/projetos/` aba **Projetos**
   - `images/obras/` aba **Obras**
   - `images/desenhos/` aba **Desenhos**
2. Envie para o GitHub (**Add file > Upload files > Commit changes**).
3. Em cerca de 1 minuto o site atualiza sozinho. O andamento aparece na aba **Actions** (círculo amarelo = publicando, verde = pronto).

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
  avatar-provisorio.svg    avatar da seção "Quem sou" (some quando existir perfil.jpg)
  perfil.jpg               (opcional) a sua foto para a seção "Quem sou"
  fundo/                   2 fotos de fundo que trocam na rolagem
  projetos/  obras/  desenhos/   fotos dos carrosséis
tools/gerar-manifesto.py   gera a lista de fotos a partir das pastas
.github/workflows/publicar.yml   publica o site e atualiza a lista a cada envio
```

## Publicar no GitHub Pages (passo a passo, valido em dezembro de 2026)

**1. Criar o repositório**
1. Entre em github.com > **+** (canto superior direito) > **New repository**.
2. Dê um nome (por exemplo `falcao-arquitetura`), marque **Public** e clique em **Create repository**.

**2. Enviar os arquivos**
1. Na página do repositório, clique em **Add file > Upload files**.
2. Arraste o **conteúdo** da pasta descompactada: `index.html`, `css`, `js`, `images`, `tools` e `.github`. Não envie o .zip.
3. Em "Commit changes", deixe marcado **Commit directly to the main branch** e clique em **Commit changes**.
   (Limites do envio pelo navegador: até 100 arquivos por vez e 25 MB por arquivo. Se faltar algum arquivo, envie em mais de uma vez.)
4. Confira se a pasta **.github** apareceu na lista de arquivos do repositório. Se ela não veio (pastas com ponto no nome ficam ocultas em alguns sistemas), crie o arquivo pelo site: **Add file > Create new file**, digite o nome `.github/workflows/publicar.yml` (as barras criam as pastas) e cole o conteúdo do arquivo `publicar.yml` que está no .zip. Depois clique em **Commit changes**.

**3. Ligar a publicação automática (obrigatório)**
1. No repositório, clique em **Settings**.
2. No menu da esquerda, em "Code and automation", clique em **Pages**.
3. Em **Build and deployment > Source**, escolha **GitHub Actions** (e não "Deploy from a branch").

**4. Publicar**
1. Clique na aba **Actions**. Deve haver uma execução chamada **Publicar site**.
2. Se não houver, ou se ela tiver ficado vermelha, clique em **Publicar site** (menu da esquerda) > **Run workflow** > **Run workflow**.
3. Espere o círculo ficar verde (cerca de 1 minuto). O endereço do site aparece no passo "Publicar" e também em Settings > Pages: `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

**Pela linha de comando:** `git init`, `git add .`, `git commit -m "Site"`, `git branch -M main`, `git remote add origin https://github.com/SEU-USUARIO/NOME.git`, `git push -u origin main`. Depois faça o passo 3.

Para usar um domínio próprio: **Settings > Pages > Custom domain**.

## Se a foto nova não aparece no site

Verifique nesta ordem:

1. **Source:** em Settings > Pages, o Source precisa estar em **GitHub Actions**. Se estiver em "Deploy from a branch", a lista de fotos nunca atualiza. Troque e faça o passo 4.
2. **Workflow no repositório:** o arquivo `.github/workflows/publicar.yml` precisa existir (passo 2.4).
3. **Aba Actions:** a última execução de "Publicar site" precisa estar verde. Se estiver vermelha, abra-a para ver o erro e clique em **Re-run all jobs**.
4. **Pasta certa:** a foto precisa estar dentro de `images/projetos`, `images/obras` ou `images/desenhos` (não direto em `images/`).
5. **Formato:** use JPG, PNG, WebP, AVIF ou GIF. Fotos do iPhone em HEIC não funcionam: converta para JPG antes. Na aba Actions, abra a execução > "Atualizar a lista de fotos": arquivos ignorados aparecem como AVISO.
6. **Tamanho:** até 25 MB por arquivo no envio pelo navegador. Para o site carregar rápido, use fotos de até uns 400 KB.
7. **Cache do navegador:** abra o site e aperte **Ctrl+F5** (no celular, abra em aba anônima).
8. **Conferir a lista:** abra `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/images/manifest.js`. Os nomes das suas fotos novas devem estar nessa lista. Se estiverem e a foto não aparece, o problema é o cache. Se não estiverem, volte ao item 1.

## Como editar

- **WhatsApp:** o site tem um único botão de WhatsApp, o botão verde flutuante no canto da tela. Em `js/main.js`, ajuste `WHATSAPP_NUMBER` (55 + DDD + número, só dígitos) e a mensagem logo abaixo. Para criar outro botão, use um link com o atributo `data-wa`.
- **Textos, endereço, e-mail e YouTube:** em `index.html`.
- **Topo (hero) com maquete 3D:** os 3 botões que giram em volta da maquete estão no `index.html` (classe `orb-btn`); para mudar o destino, troque o `href`. A forma da maquete (as caixas) e a velocidade do giro ficam na parte 10 do `js/main.js` (lista `PARTES` e `ORBIT_SPEED`). Quem pede "menos animação" no aparelho vê os botões parados, lado a lado.
- **Cartões que abrem:** nos cartões das seções Serviços, Execução e Regularização, o título e a etiqueta ficam à mostra e a descrição só aparece ao passar o mouse, ao focar com o teclado ou ao clicar (o clique mantém aberto). O texto de cada cartão fica no `index.html`; o comportamento está na parte 11 do `js/main.js`.
- **Quem sou e currículo:** em `index.html`, seção "SOBRE E CURRÍCULO". Para incluir um item na linha do tempo, copie um `<li>` da lista.
- **Foto da seção "Quem sou":** salve a sua foto como `images/perfil.jpg` (ou `perfil.png`, `perfil.webp`) e envie para o GitHub. Ela substitui o avatar provisório sozinha. Prefira uma foto quadrada ou de rosto, com pelo menos 400 px.
- **Simulador de orçamento:** os valores do CUB-BA ficam no começo da parte 9 do `js/main.js` (`CUB_TIPOS`), por tipo de edificação, projeto-padrão e padrão (baixo, normal, alto), cada um com o mês de referência. Atualize todo mês com os valores do Sinduscon-BA, sem desoneração. Para incluir um padrão que falta (como CAL-8 alto), acrescente uma linha `alto: { v: 0000.00, m: "mês/ano" }`. Os fatores de acabamento (`FATORES`) ficam logo abaixo.
- **Cores:** em `css/style.css`, parte 1 (variáveis `--blue`, `--accent`, `--hero`...).
- **Ver o site no seu computador:** abra o `index.html` no navegador. Depois de incluir fotos, rode `python3 tools/gerar-manifesto.py` para atualizar a lista (no GitHub isso é automático).
- **Outro grupo de fotos (além de projetos, obras e desenhos):** crie a pasta em `images/` e inclua o nome em `GRUPOS` no `tools/gerar-manifesto.py` e em `GROUPS` e `LABELS` no `js/main.js`.

## Como o código está organizado

Cada arquivo tem um índice no topo e comentários em cada etapa.

- **index.html:** uma seção por bloco do site, cada uma com um comentário `<!-- ===== NOME ===== -->`.
- **css/style.css:** 21 partes numeradas, mais as 13b e 13c (sobre e simulador) (cores, base, botões, cabeçalho, carrossel, mapa, celular...).
- **js/main.js:** 11 partes numeradas (WhatsApp, fotos, foto ampliada, carrossel 3D, fundo, animações, projetos em movimento, simulador de orçamento, maquete 3D do topo, cartões que abrem...).

## Antes de divulgar

- Algumas fotos mostram nomes de clientes nas fachadas (como Stocco, Pax Dominus e Primavera Center) e operários trabalhando. Confirme a autorização de uso de imagem.
- As pranchas da aba Desenhos tiveram os carimbos com dados pessoais (nomes, CPF, RG, endereço) cobertos ou recortados. Ainda aparecem o nome de uma rua e números de vizinhos em um dos desenhos. Ao incluir novos desenhos, cubra esses dados antes.
- As fontes (Manrope e Orbitron) vêm do Google Fonts e exigem internet.
