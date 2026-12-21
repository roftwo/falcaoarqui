/* ==========================================================================
   FALCÃO ARQUITETURA – COMPORTAMENTOS DA PÁGINA
   Ordem do arquivo:
    1. Configuração (WhatsApp)           5. Fundo fixo com 2 fotos
    2. Fotos do site e utilidades        6. Animação de entrada e menu ativo
    3. Foto ampliada (lightbox)          7. Projetos em movimento (tela cheia)
    4. Projetos: carrossel 3D            8. Alinhamento do grid
                                         9. Simulador de orçamento
                                        10. Hero: maquete 3D e botões em órbita
                                        11. Cartões que abrem ao clicar
   As fotos vêm de images/manifest.js (gerado sozinho a partir das pastas de imagens) e
   alimentam o carrossel, a galeria em grade, a foto ampliada e a seção em movimento.
   ========================================================================== */


/* ---------- 1. CONFIGURAÇÃO ---------- */
// Número do WhatsApp: 55 + DDD + número, só dígitos
var WHATSAPP_NUMBER = "5573991113429";
// Mensagem que já aparece escrita quando a pessoa abre a conversa
var WHATSAPP_MESSAGE = "Olá! Vi o site da Falcão Arquitetura e gostaria de conversar sobre um projeto.";

// Todo link com o atributo data-wa vira um link para o WhatsApp (hoje só o botão flutuante)
document.querySelectorAll("[data-wa]").forEach(function (a) {
  a.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(WHATSAPP_MESSAGE);
  a.target = "_blank";
  a.rel = "noopener";
});


/* ---------- 2. FOTOS DO SITE E UTILIDADES ---------- */
// Ano atual no rodapé
document.getElementById("ano").textContent = new Date().getFullYear();

// Pessoa pediu menos animação no aparelho?
var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Caminho da foto com acentos e espaços do nome do arquivo convertidos para URL
// (fotos embutidas, que começam com "data:", ficam como estão)
function photoUrl(path) {
  return /^data:/.test(path) ? path : path.split("/").map(encodeURIComponent).join("/");
}

// Cria uma <figure class="shot"> para cada foto da lista images/manifest.js.
// Cada foto tem: group (projetos, obras ou desenhos), cat (categoria), cap (legenda) e src (arquivo).
var galleryBox = document.getElementById("grid");
(window.FOTOS || []).forEach(function (foto) {
  var figure = document.createElement("figure");
  figure.className = "shot";
  figure.dataset.set = foto.group;
  figure.dataset.cap = foto.cat + " · " + foto.cap;

  var img = document.createElement("img");
  img.src = photoUrl(foto.src);
  img.alt = foto.cap;
  img.loading = "lazy";

  var label = document.createElement("figcaption");
  var category = document.createElement("small");
  category.textContent = foto.cat;                       // textContent: nome do arquivo nunca vira HTML
  label.appendChild(category);
  label.appendChild(document.createTextNode(foto.cap));

  figure.appendChild(img);
  figure.appendChild(label);
  galleryBox.appendChild(figure);
});

// Foto da seção "Quem sou": usa images/perfil.jpg (ou .png/.webp) se existir; senão, fica o avatar provisório
var profilePhoto = document.getElementById("aboutPhoto");
if (profilePhoto && window.FOTO_PERFIL) profilePhoto.src = photoUrl(window.FOTO_PERFIL);

// Lista com todas as fotos do site (as figuras criadas acima)
var allShots = [].slice.call(document.querySelectorAll(".shot"));

// Número com dois dígitos: 7 -> "07"
function pad2(n) { return ("0" + n).slice(-2); }


/* ---------- 3. FOTO AMPLIADA (LIGHTBOX) ----------
   Abre ao clicar numa foto (da galeria ou do carrossel) e navega só dentro do mesmo grupo. */
var lightbox = document.getElementById("lb");
var lightboxList = [];   // fotos do grupo aberto
var lightboxIndex = 0;   // posição da foto aberta

// Mostra a foto de posição k (volta ao início depois da última)
function showLightbox(k) {
  lightboxIndex = (k + lightboxList.length) % lightboxList.length;
  var shot = lightboxList[lightboxIndex];
  lightbox.querySelector("img").src = shot.querySelector("img").src;
  lightbox.querySelector("p").textContent =
    shot.dataset.cap + "  ·  " + pad2(lightboxIndex + 1) + " / " + lightboxList.length;
}

// Clicar numa foto abre a foto ampliada, com a lista do mesmo grupo (projetos, obras ou desenhos)
allShots.forEach(function (shot) {
  shot.addEventListener("click", function () {
    lightboxList = allShots.filter(function (x) { return x.dataset.set === shot.dataset.set; });
    showLightbox(lightboxList.indexOf(shot));
    lightbox.classList.add("on");
  });
});

// Setas de avançar e voltar (stopPropagation evita fechar a foto ao clicar nelas)
lightbox.querySelector(".prev").addEventListener("click", function (e) { e.stopPropagation(); showLightbox(lightboxIndex - 1); });
lightbox.querySelector(".next").addEventListener("click", function (e) { e.stopPropagation(); showLightbox(lightboxIndex + 1); });

// Clicar fora das setas fecha; no teclado: Esc fecha, setas navegam
lightbox.addEventListener("click", function () { lightbox.classList.remove("on"); });
document.addEventListener("keydown", function (e) {
  if (!lightbox.classList.contains("on")) return;
  if (e.key === "Escape") lightbox.classList.remove("on");
  else if (e.key === "ArrowRight") showLightbox(lightboxIndex + 1);
  else if (e.key === "ArrowLeft") showLightbox(lightboxIndex - 1);
});


/* ---------- 4. PROJETOS: CARROSSEL 3D ---------- */
(function () {
  var ring = document.getElementById("ring");
  var stage = document.getElementById("ringStage");
  var gallery = document.getElementById("grid");
  var hint = document.getElementById("hint");

  var SPEED = 0.06;          // graus por quadro (giro automático)
  var cards = [];            // fotos do anel
  var count = 0;             // quantas fotos tem o grupo atual
  var radius = 0;            // raio do anel (calculado a partir da largura da foto)
  var angle = 0;             // ângulo atual do anel
  var dragging = false, moved = false, dragStartX = 0, dragStartAngle = 0, pressedEl = null;
  var hovered = null;        // foto sob o mouse (fica ampliada)

  // --- Montagem do anel para um grupo de fotos ("projetos", "obras" ou "desenhos") ---
  function buildRing(group) {
    var shots = allShots.filter(function (s) { return s.dataset.set === group; });
    count = shots.length;
    ring.innerHTML = "";
    cards = [];
    hovered = null;

    // a galeria em grade mostra só o grupo escolhido
    allShots.forEach(function (s) { s.style.display = s.dataset.set === group ? "" : "none"; });

    shots.forEach(function (shot, i) {
      // estrutura de cada foto: .card3d > .cf (borda) > .ci (foto) + .num (placa do número)
      var card = document.createElement("div");
      card.className = "card3d";
      card.innerHTML =
        '<div class="cf"><div class="ci"><img draggable="false">' +
        '<span class="num"><span class="nt">' + pad2(i + 1) + "</span></span></div></div>";
      var img = card.querySelector("img");
      img.src = shot.querySelector("img").src;
      img.alt = shot.querySelector("img").alt;
      card.shot = shot;            // guarda a foto original (para abrir a foto ampliada)
      ring.appendChild(card);
      cards.push(card);
    });
    layout();
  }

  // --- Posiciona cada foto em volta do anel ---
  function layout() {
    if (!cards[0]) return;
    var w = cards[0].offsetWidth;
    if (!w) return;                                   // anel escondido (modo grade)
    radius = Math.round((w / 2) / Math.tan(Math.PI / count) * 1.14);
    cards.forEach(function (card, i) {
      card.index = i;
      card.baseWidth = w;
      placeCard(card, card === hovered);
    });
  }

  // --- Posição e tamanho de uma foto; ampliada = mostra a foto inteira, maior e mais à frente ---
  function placeCard(card, enlarged) {
    var img = card.querySelector("img");
    var aspect = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
    if (enlarged) {
      var h = card.baseWidth * 1.69;
      var w = Math.min(h * aspect, card.baseWidth * 3.2);
      h = w / aspect;
      card.style.width = w + "px";
      card.style.height = h + "px";
      card.style.margin = (-h / 2) + "px 0 0 " + (-w / 2) + "px";
    } else {
      card.style.width = card.style.height = card.style.margin = "";   // volta ao tamanho do CSS
    }
    card.style.transform = "rotateY(" + (card.index * 360 / count) + "deg) translateZ(" + (radius + (enlarged ? 80 : 0)) + "px)";
    card.style.filter = enlarged
      ? "drop-shadow(0 0 14px rgba(61,123,255,1)) drop-shadow(0 18px 30px rgba(0,0,0,.6))"
      : "";
  }

  // --- Giro contínuo (um quadro por vez) ---
  function tick() {
    if (!dragging && !reduceMotion && stage.offsetWidth) angle -= SPEED;
    ring.style.transform = "translateZ(-" + radius + "px) rotateY(" + angle + "deg)";
    requestAnimationFrame(tick);
  }

  // --- Arrastar para girar (mouse ou dedo) e clicar para ampliar ---
  stage.addEventListener("pointerdown", function (e) {
    dragging = true; moved = false; dragStartX = e.clientX; dragStartAngle = angle; pressedEl = e.target;
  });
  window.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    var dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 5) moved = true;
    angle = dragStartAngle + dx * 0.3;
  });
  window.addEventListener("pointerup", function () {
    if (!dragging) return;
    dragging = false;
    if (!moved && pressedEl && pressedEl.closest) {          // foi um clique, não um arrasto
      var card = pressedEl.closest(".card3d");
      if (card) card.shot.click();                           // abre a foto ampliada
    }
  });

  // --- Mouse sobre uma foto: ela aumenta; o anel continua girando ---
  stage.addEventListener("mouseover", function (e) {
    var card = e.target.closest && e.target.closest(".card3d");
    if (card === hovered) return;
    if (hovered) placeCard(hovered, false);
    hovered = card || null;
    if (hovered) placeCard(hovered, true);
  });
  stage.addEventListener("mouseleave", function () {
    if (hovered) { placeCard(hovered, false); hovered = null; }
  });

  // --- Botões "Anel" e "Grade" ---
  document.querySelectorAll(".tabs button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var showGrid = btn.dataset.view === "grid";
      stage.hidden = showGrid;
      hint.hidden = showGrid;
      gallery.hidden = !showGrid;
      document.querySelectorAll(".tabs button").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      if (!showGrid) layout();
    });
  });

  // --- Abas dos grupos (só aparecem quando há mais de um grupo com fotos) ---
  var GROUPS = ["projetos", "obras", "desenhos"];                      // ordem das abas
  var LABELS = { projetos: "Projetos", obras: "Obras", desenhos: "Desenhos" };
  var groups = GROUPS.filter(function (g) {
    return allShots.some(function (s) { return s.dataset.set === g; });
  });
  var tabsBox = document.getElementById("setTabs");
  if (tabsBox && groups.length > 1) {
    groups.forEach(function (g, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = LABELS[g];
      btn.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      btn.addEventListener("click", function () {
        angle = 0;
        buildRing(g);
        [].forEach.call(tabsBox.children, function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
      });
      tabsBox.appendChild(btn);
    });
  }

  // --- Início ---
  window.addEventListener("resize", layout);
  buildRing(groups[0] || "projetos");
  tick();
})();


/* ---------- 5. FUNDO FIXO COM 2 FOTOS ----------
   A 1ª foto aparece na metade de cima da página e a 2ª na metade de baixo (com transição suave pelo CSS). */
(function () {
  var photos = [].slice.call(document.querySelectorAll("#bgfx img"));
  if (!photos.length) return;

  function updateBackground() {
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;
    var progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;   // 0 = topo, 1 = fim
    var active = Math.min(photos.length - 1, Math.floor(progress * photos.length));
    photos.forEach(function (img, i) { img.style.opacity = i === active ? "1" : "0"; });
  }

  window.addEventListener("scroll", updateBackground, { passive: true });
  window.addEventListener("resize", updateBackground);
  updateBackground();
})();


/* ---------- 6. ANIMAÇÃO DE ENTRADA E MENU ATIVO ---------- */
(function () {
  if (!("IntersectionObserver" in window)) return;

  // Cartões, etapas e títulos sobem suavemente quando aparecem na tela
  if (!reduceMotion) {
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add("in");
        reveal.unobserve(el);
        setTimeout(function () { el.style.removeProperty("--d"); }, 1300);   // tira o atraso para o hover responder na hora
      });
    }, { threshold: 0.12 });

    document.querySelectorAll(".card, .step, .panel, .contact, .eyebrow, section h2").forEach(function (el, i) {
      el.classList.add("rv");
      el.style.setProperty("--d", (i % 4) * 70 + "ms");                     // atraso escalonado
      reveal.observe(el);
    });
  }

  // Destaca no menu o link da seção que está no meio da tela
  var menuLinks = [].slice.call(document.querySelectorAll("nav a"));
  var current = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      menuLinks.forEach(function (link) {
        link.classList.toggle("on", link.getAttribute("href") === "#" + entry.target.id);
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("section[id]").forEach(function (s) { current.observe(s); });
})();


/* ---------- 7. PROJETOS EM MOVIMENTO (TELA CHEIA) ----------
   Passa as fotos de projetos e desenhos (nunca as de obra) em ordem aleatória, com zoom lento. */
(function () {
  var stageEl = document.getElementById("cineStage");
  var section = document.getElementById("cinema");
  if (!stageEl || !section) return;

  var SLIDE_TIME = 7000;     // milissegundos por foto
  var caption = document.getElementById("cineCap");
  var bar = document.getElementById("cineBar");

  // Fotos disponíveis (sem obras), embaralhadas
  var photos = allShots
    .filter(function (s) { return s.dataset.set !== "obras"; })
    .map(function (s) { return { src: s.querySelector("img").src, caption: s.dataset.cap }; });
  for (var i = photos.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = photos[i]; photos[i] = photos[j]; photos[j] = tmp;
  }

  // Cria um slide por foto, com zoom e ponto de partida levemente diferentes
  var slides = photos.map(function (photo) {
    var slide = document.createElement("div");
    slide.className = "cs";
    slide.style.setProperty("--tx", (Math.random() * 4 - 2).toFixed(1) + "%");
    slide.style.setProperty("--ty", (Math.random() * 3 - 1.5).toFixed(1) + "%");
    slide.style.setProperty("--o", (30 + Math.random() * 40).toFixed(0) + "% " + (30 + Math.random() * 40).toFixed(0) + "%");
    var img = document.createElement("img");
    img.src = photo.src;
    img.alt = "";
    slide.appendChild(img);
    stageEl.appendChild(slide);
    return slide;
  });

  var current = -1, timer = null, visible = false;

  // Mostra o slide k e agenda o próximo
  function showSlide(k) {
    var previous = current;
    current = (k + slides.length) % slides.length;
    if (previous >= 0 && previous !== current) {               // o anterior sai devagar (.out mantém o zoom)
      var old = slides[previous];
      old.classList.remove("on");
      old.classList.add("out");
      setTimeout(function () { old.classList.remove("out"); }, 1400);
    }
    slides[current].classList.remove("out");
    slides[current].classList.add("on");
    caption.textContent = photos[current].caption;

    bar.style.animation = "none";                              // reinicia a barra de progresso
    void bar.offsetWidth;
    bar.style.animation = "cbar " + SLIDE_TIME + "ms linear forwards";

    clearTimeout(timer);
    if (visible) timer = setTimeout(function () { showSlide(current + 1); }, SLIDE_TIME);
  }

  // Só roda enquanto a seção está na tela (economiza bateria)
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible = entry.isIntersecting;
        if (visible) showSlide(Math.max(current, 0));
        else clearTimeout(timer);
      });
    }, { threshold: 0.25 }).observe(section);
  } else {
    visible = true;
    showSlide(0);
  }
})();


/* ---------- 8. ALINHAMENTO DO GRID ----------
   O grid da seção de projetos e o do palco do carrossel precisam ter as linhas horizontais na mesma altura.
   Calculamos o deslocamento (--gy) e o CSS aplica. */
(function () {
  var section = document.getElementById("projetos");
  var stage = document.getElementById("ringStage");
  if (!section || !stage) return;

  function alignGrid() {
    var offset = stage.getBoundingClientRect().top - section.getBoundingClientRect().top;
    section.style.setProperty("--gy", (((offset % 120) + 120) % 120) + "px");
  }

  alignGrid();
  window.addEventListener("resize", alignGrid);
  window.addEventListener("load", alignGrid);
  if (window.ResizeObserver) new ResizeObserver(alignGrid).observe(section);
})();


/* ---------- 9. SIMULADOR DE ORÇAMENTO ----------
   Estimativa de custo pelo CUB/m² do Sinduscon-BA (NBR 12.721, sem desoneração).
   Conta: custo da obra = área x CUB x fator;  projetos = custo da obra x taxa;  total = obra + projetos. */
(function () {
  var areaInput = document.getElementById("calc-area");
  if (!areaInput) return;

  // >>> ATUALIZE TODO MÊS: valores do CUB-BA (R$/m²) divulgados pelo Sinduscon-BA, sem desoneração <<<
  // Cada padrão tem valor (v) e mês de referência (m). Padrão que não está na lista não aparece no simulador;
  // para incluir, basta acrescentar a linha. Os valores abaixo foram reunidos de out e nov/2026.
  var CUB_TIPOS = [
    { label: "Residencial unifamiliar (casa)", projetos: [
      { cod: "R1", label: "R1, casa de 1 pavimento", padroes: {
        baixo:  { v: 2350.01, m: "nov/2026" },
        normal: { v: 2744.41, m: "nov/2026" },
        alto:   { v: 3378.52, m: "nov/2026" } } }
    ] },
    { label: "Residencial multifamiliar (prédio)", projetos: [
      { cod: "PP-4", label: "PP-4, prédio popular (4 pavimentos)", padroes: {
        baixo:  { v: 2140.64, m: "nov/2026" },
        normal: { v: 2602.81, m: "nov/2026" } } },
      { cod: "R-8", label: "R-8, edifício (8 pavimentos)", padroes: {
        baixo:  { v: 2009.15, m: "out/2026" },
        normal: { v: 2258.33, m: "nov/2026" },
        alto:   { v: 2674.05, m: "out/2026" } } },
      { cod: "R-16", label: "R-16, edifício (16 pavimentos)", padroes: {
        normal: { v: 2187.04, m: "nov/2026" },
        alto:   { v: 2837.26, m: "nov/2026" } } }
    ] },
    { label: "Comercial, salas e lojas", projetos: [
      { cod: "CSL-8", label: "CSL-8, salas e lojas (8 pavimentos)", padroes: {
        normal: { v: 2249.70, m: "nov/2026" } } },
      { cod: "CSL-16", label: "CSL-16, salas e lojas (16 pavimentos)", padroes: {
        normal: { v: 2997.18, m: "out/2026" },
        alto:   { v: 3238.27, m: "out/2026" } } }
    ] },
    { label: "Comercial, andares livres (escritórios)", projetos: [
      { cod: "CAL-8", label: "CAL-8, andares livres (8 pavimentos)", padroes: {
        normal: { v: 2617.90, m: "nov/2026" } } }
    ] }
  ];
  var PADROES = [["baixo", "Baixo"], ["normal", "Normal"], ["alto", "Alto"]];   // ordem e nome na tela
  var PADRAO_INICIAL = "alto";                                                  // padrão selecionado ao abrir a página

  // Fatores de acabamento/complexidade (o marcado com padrao: true já vem selecionado)
  var FATORES = [
    { label: "1,00x, CUB puro (sem complementos)", valor: 1.00 },
    { label: "1,15x, Complementos usuais (fundação e extras)", valor: 1.15, padrao: true },
    { label: "1,30x, Alta complexidade (vãos livres, automação)", valor: 1.30 }
  ];

  // Cores do gráfico (iguais às da legenda no CSS)
  var COR_BASE = "#3d7bff", COR_EXTRA = "#1fb866", COR_PROJ = "#bcd0ff";

  var tipoSelect = document.getElementById("calc-tipo");
  var projetoSelect = document.getElementById("calc-projeto");
  var padraoSelect = document.getElementById("calc-padrao");
  var cubInput = document.getElementById("calc-cub");
  var cubNote = document.getElementById("calc-cub-ref");
  var taxaInput = document.getElementById("calc-taxa");
  var fatorSelect = document.getElementById("calc-fator");
  var donut = document.getElementById("calc-donut");

  function money(v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
  function percent(v) { return v.toFixed(1).replace(".", ",") + "%"; }
  function decimal(v) { return v.toString().replace(".", ","); }
  function text(id, value) { document.getElementById(id).textContent = value; }

  // Troca as opções de um seletor (values = lista de [valor, texto])
  function fillSelect(select, items, selectedValue) {
    select.innerHTML = "";
    items.forEach(function (item) {
      var option = document.createElement("option");
      option.value = item[0];
      option.textContent = item[1];
      option.selected = String(item[0]) === String(selectedValue);
      select.appendChild(option);
    });
  }

  // Cascata: tipo -> projeto-padrão -> padrão de acabamento (só aparecem os que têm valor de CUB)
  function updateProjetos() {
    var tipo = CUB_TIPOS[tipoSelect.value];
    fillSelect(projetoSelect, tipo.projetos.map(function (p, i) { return [i, p.label]; }), 0);
    updatePadroes();
  }
  function updatePadroes() {
    var projeto = CUB_TIPOS[tipoSelect.value].projetos[projetoSelect.value];
    var disponiveis = PADROES.filter(function (p) { return projeto.padroes[p[0]]; });
    var atual = padraoSelect.value;
    var escolhido = disponiveis.some(function (p) { return p[0] === atual; }) ? atual
      : (projeto.padroes[PADRAO_INICIAL] ? PADRAO_INICIAL : (projeto.padroes.normal ? "normal" : disponiveis[0][0]));   // mantém o padrão; senão o inicial, senão "normal"
    fillSelect(padraoSelect, disponiveis, escolhido);
    fillCub();
  }
  // Preenche o campo do CUB com o valor do padrão escolhido
  function fillCub() {
    var projeto = CUB_TIPOS[tipoSelect.value].projetos[projetoSelect.value];
    var dado = projeto.padroes[padraoSelect.value];
    var nomePadrao = padraoSelect.options[padraoSelect.selectedIndex].textContent;
    cubInput.value = dado.v;
    cubNote.textContent = "CUB-BA " + projeto.cod + " " + nomePadrao.toLowerCase() + ", ref. " + dado.m + ".";
    calculate();
  }

  // Faz a conta e atualiza a tela
  function calculate() {
    var area = Math.max(0, parseFloat(areaInput.value) || 0);
    var cub = Math.max(0, parseFloat(cubInput.value) || 0);
    var taxa = Math.max(0, parseFloat(taxaInput.value) || 0);
    var fator = parseFloat(fatorSelect.value) || 1;

    var base = area * cub;                           // CUB puro
    var obra = base * fator;                         // com acabamento/complexidade
    var extras = Math.max(0, obra - base);           // o que o fator acrescenta
    var projetos = obra * (taxa / 100);
    var total = obra + projetos;

    var pctBase = total > 0 ? base / total * 100 : 0;
    var pctExtra = total > 0 ? extras / total * 100 : 0;
    var pctProj = total > 0 ? projetos / total * 100 : 0;

    text("calc-obra", money(obra));
    text("calc-obra-m2", "Custo efetivo: " + money(area > 0 ? obra / area : 0) + " / m²");
    text("calc-label-taxa", decimal(taxa) + "%");
    text("calc-proj", money(projetos));
    text("calc-proj-m2", "Equivalente a " + money(area > 0 ? projetos / area : 0) + " / m²");
    text("calc-total", money(total));
    text("calc-pct", percent(pctProj));
    text("calc-leg-fator", fator.toFixed(2).replace(".", ",") + "x");
    text("calc-leg-taxa", decimal(taxa) + "%");
    text("calc-leg-base", money(base) + " (" + percent(pctBase) + ")");
    text("calc-leg-extra", money(extras) + " (" + percent(pctExtra) + ")");
    text("calc-leg-proj", money(projetos) + " (" + percent(pctProj) + ")");

    // gráfico de rosca: três fatias seguidas (base, complementos, projetos)
    var corte1 = pctBase.toFixed(2), corte2 = (pctBase + pctExtra).toFixed(2);
    donut.style.background = "conic-gradient(" + COR_BASE + " 0% " + corte1 + "%, " + COR_EXTRA + " " + corte1 +
      "% " + corte2 + "%, " + COR_PROJ + " " + corte2 + "% 100%)";
  }

  // Monta os seletores e liga os eventos
  fillSelect(tipoSelect, CUB_TIPOS.map(function (t, i) { return [i, t.label]; }), 0);
  fillSelect(fatorSelect, FATORES.map(function (f) { return [f.valor, f.label]; }),
    (FATORES.filter(function (f) { return f.padrao; })[0] || FATORES[0]).valor);

  tipoSelect.addEventListener("change", updateProjetos);
  projetoSelect.addEventListener("change", updatePadroes);
  padraoSelect.addEventListener("change", fillCub);
  cubInput.addEventListener("input", function () {   // CUB digitado à mão: avisa e usa o valor
    cubNote.textContent = "Valor personalizado.";
    calculate();
  });
  [areaInput, taxaInput, fatorSelect].forEach(function (el) {
    el.addEventListener("input", calculate);
    el.addEventListener("change", calculate);
  });

  updateProjetos();
})();


/* ---------- 10. HERO: MAQUETE 3D E BOTÕES EM ÓRBITA ----------
   A maquete é feita de caixas 3D de CSS (sem biblioteca). Os 3 botões giram em volta dela:
   a cada quadro calculamos a posição de cada um num círculo e o CSS faz o resto. */
(function () {
  var world = document.getElementById("world");
  var house = document.getElementById("house");
  var ring = document.getElementById("orbitRing");
  if (!world || !house) return;

  var ORBIT_MAX = 300;         // raio máximo do círculo dos botões (px, antes da escala); em telas estreitas ele diminui para não cortar
  var ORBIT_HEIGHT = -70;      // altura do círculo em relação ao chão (negativo = para cima)
  var ORBIT_SPEED = 0.35;      // graus por quadro (giro dos botões)
  var HOUSE_SPEED = 0.18;      // graus por quadro (giro da maquete)

  /* --- Maquete: cada linha é uma caixa. x e z = posição no chão (centro); base = altura do fundo;
         w, d, h = largura, profundidade e altura; mat = material (classe m-... no CSS) --- */
  var PARTES = [
    { x: 0,    z: 0,   w: 400, d: 320, base: -10, h: 10,  mat: "m-land"  },   // terreno
    { x: 10,   z: 100, w: 120, d: 60,  base: 0,   h: 3,   mat: "m-pool"  },   // piscina
    { x: -40,  z: -25, w: 250, d: 150, base: 0,   h: 68,  mat: "m-glass" },   // térreo envidraçado
    { x: -15,  z: -45, w: 205, d: 115, base: 68,  h: 62,  mat: "m-wall"  },   // pavimento superior
    { x: -15,  z: 31,  w: 215, d: 36,  base: 68,  h: 3,   mat: "m-wood"  },   // deck do terraço
    { x: -15,  z: 49,  w: 215, d: 2,   base: 71,  h: 16,  mat: "m-glass" },   // guarda-corpo de vidro
    { x: -15,  z: -44, w: 170, d: 117, base: 82,  h: 30,  mat: "m-glass" },   // faixa de janelas
    { x: -10,  z: -40, w: 245, d: 150, base: 130, h: 7,   mat: "m-roof"  },   // laje de cobertura
    { x: -130, z: 78,  w: 52,  d: 52,  base: 0,   h: 150, mat: "m-stone" },   // torre de pedra
    { x: 138,  z: 102, w: 95,  d: 80,  base: 64,  h: 5,   mat: "m-wood"  },   // cobertura do pergolado
    { x: 95,   z: 65,  w: 6,   d: 6,   base: 0,   h: 64,  mat: "m-wood"  },   // pilares do pergolado
    { x: 180,  z: 65,  w: 6,   d: 6,   base: 0,   h: 64,  mat: "m-wood"  },
    { x: 95,   z: 140, w: 6,   d: 6,   base: 0,   h: 64,  mat: "m-wood"  },
    { x: 180,  z: 140, w: 6,   d: 6,   base: 0,   h: 64,  mat: "m-wood"  }
  ];

  // Monta uma caixa 3D com 6 lados (frente, trás, direita, esquerda, topo e fundo)
  function addBox(p) {
    var box = document.createElement("div");
    box.className = "box";
    box.style.transform = "translate3d(" + p.x + "px," + (-(p.base + p.h / 2)) + "px," + p.z + "px)";
    [
      [p.w, p.h, "translateZ(" + p.d / 2 + "px)"],
      [p.w, p.h, "rotateY(180deg) translateZ(" + p.d / 2 + "px)"],
      [p.d, p.h, "rotateY(90deg) translateZ(" + p.w / 2 + "px)"],
      [p.d, p.h, "rotateY(-90deg) translateZ(" + p.w / 2 + "px)"],
      [p.w, p.d, "rotateX(90deg) translateZ(" + p.h / 2 + "px)"],
      [p.w, p.d, "rotateX(-90deg) translateZ(" + p.h / 2 + "px)"]
    ].forEach(function (side) {
      var face = document.createElement("div");
      face.className = "face " + p.mat;
      face.style.width = side[0] + "px";
      face.style.height = side[1] + "px";
      face.style.left = (-side[0] / 2) + "px";
      face.style.top = (-side[1] / 2) + "px";
      face.style.transform = side[2];
      box.appendChild(face);
    });
    house.appendChild(box);
  }
  PARTES.forEach(addBox);

  var radius = ORBIT_MAX;      // raio em uso (recalculado conforme a largura da tela)

  // Trilho tracejado do círculo dos botões
  function placeRing() {
    ring.style.width = ring.style.height = (radius * 2) + "px";
    ring.style.left = ring.style.top = (-radius) + "px";
    ring.style.transform = "translate3d(0," + ORBIT_HEIGHT + "px,0) rotateX(90deg)";
  }

  // --- Botões em órbita ---
  var buttons = [].slice.call(world.querySelectorAll(".orb-btn"));
  if (reduceMotion) world.classList.add("static");   // o CSS compacta os botões quando não há animação
  var houseAngle = 0, orbitAngle = 0, paused = false, visible = true;
  var tilt = 0, scale = 1;                           // lidos do CSS (variáveis --tilt e --sc)

  var sceneWidth = 0;                                // largura da área da maquete

  function readCss() {
    var style = getComputedStyle(world);
    tilt = parseFloat(style.getPropertyValue("--tilt")) || 0;
    scale = parseFloat(style.getPropertyValue("--sc")) || 1;
    // o círculo não pode passar da borda da tela: usa a distância do centro da maquete até a borda mais próxima
    var box = world.parentNode.getBoundingClientRect();
    sceneWidth = box.width;
    var centerX = box.left + box.width / 2;
    var edge = Math.min(centerX, window.innerWidth - centerX);
    radius = Math.max(100, Math.min(ORBIT_MAX, (edge - 95) / scale));
    placeRing();
  }

  function render() {
    house.style.transform = "rotateY(" + houseAngle.toFixed(2) + "deg)";
    buttons.forEach(function (btn, i) {
      var t = (orbitAngle + i * 120) * Math.PI / 180;
      var x = radius * Math.sin(t);
      var y = ORBIT_HEIGHT;
      var z = radius * Math.cos(t);
      if (reduceMotion) {                                                  // sem animação: os 3 ficam em fila, na frente da maquete
        x = (i - 1) * (Math.min(sceneWidth - 16, 660) / 3) / scale;
        y = ORBIT_HEIGHT + 190;
        z = radius;
      }
      var depth = (z + radius) / (2 * radius);                             // 0 = no fundo, 1 = na frente
      btn.style.opacity = (0.45 + 0.55 * depth).toFixed(2);
      // o botão sempre fica de frente para a tela: desfaz a inclinação e a escala do mundo
      btn.style.transform = "translate3d(" + x.toFixed(1) + "px," + y + "px," + z.toFixed(1) + "px) " +
        "translate(-50%,-50%) rotateX(" + (-tilt) + "deg) scale(" + (1 / scale).toFixed(3) + ")";
    });
  }

  function tick() {
    if (visible && !paused && !reduceMotion) {
      orbitAngle += ORBIT_SPEED;
      houseAngle += HOUSE_SPEED;
    }
    if (visible) render();
    requestAnimationFrame(tick);
  }

  // O giro para enquanto o mouse ou o teclado estiver num botão (facilita o clique)
  buttons.forEach(function (btn) {
    btn.addEventListener("mouseenter", function () { paused = true; });
    btn.addEventListener("mouseleave", function () { paused = false; });
    btn.addEventListener("focus", function () { paused = true; });
    btn.addEventListener("blur", function () { paused = false; });
  });
  // Só anima enquanto o topo da página está na tela
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }).observe(world.parentNode);
  }

  window.addEventListener("resize", function () { readCss(); render(); });
  readCss();
  render();
  tick();
})();


/* ---------- 11. CARTÕES QUE ABREM AO CLICAR ----------
   Nos cartões (.card) o título e a etiqueta ficam sempre à mostra; a descrição só aparece com o mouse em cima,
   com foco do teclado ou depois de um clique (o clique "prende" o cartão aberto; outro clique fecha). */
(function () {
  document.querySelectorAll(".card").forEach(function (card) {
    var title = card.querySelector("h3");
    if (!title || !card.querySelector("p")) return;

    // tudo que não é etiqueta nem título (descrição e link) vai para uma caixa que abre e fecha
    var inner = document.createElement("div");
    inner.className = "card-more-inner";
    [].slice.call(card.children).forEach(function (el) {
      if (el !== title && !el.classList.contains("n")) inner.appendChild(el);
    });
    var more = document.createElement("div");
    more.className = "card-more";
    more.appendChild(inner);
    card.appendChild(more);

    // o título vira um botão, assim o teclado (Tab, Enter, Espaço) e os leitores de tela também abrem o cartão
    var button = document.createElement("button");
    button.type = "button";
    button.className = "card-toggle";
    button.setAttribute("aria-expanded", "false");
    button.textContent = title.textContent;
    title.textContent = "";
    title.appendChild(button);

    // clicar em qualquer ponto do cartão (menos em links) abre ou fecha
    card.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      var open = !card.classList.contains("open");
      card.classList.toggle("open", open);
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
})();
