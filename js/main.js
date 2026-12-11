/* ==========================================================================
   FALCÃO ARQUITETURA – COMPORTAMENTOS DA PÁGINA
   Ordem do arquivo:
    1. Configuração (WhatsApp)           5. Fundo fixo com 2 fotos
    2. Fotos do site e utilidades        6. Animação de entrada e menu ativo
    3. Foto ampliada (lightbox)          7. Projetos em movimento (tela cheia)
    4. Projetos: carrossel 3D            8. Alinhamento do grid
   As fotos vêm de images/manifest.js (gerado sozinho a partir das pastas de imagens) e
   alimentam o carrossel, a galeria em grade, a foto ampliada e a seção em movimento.
   ========================================================================== */


/* ---------- 1. CONFIGURAÇÃO ---------- */
// Número do WhatsApp: 55 + DDD + número, só dígitos
var WHATSAPP_NUMBER = "5573991113429";
// Mensagem que já aparece escrita quando a pessoa abre a conversa
var WHATSAPP_MESSAGE = "Olá! Vi o site da Falcão Arquitetura e gostaria de conversar sobre um projeto.";

// Todo link com o atributo data-wa vira um link para o WhatsApp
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

    document.querySelectorAll(".card, .step, .contact, .eyebrow, section h2").forEach(function (el, i) {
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
