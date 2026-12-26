// Languages: the page follows the browser's language (English or Portuguese); ?lang=pt or ?lang=en picks one by hand.
// data-i18n="key" fills the element, data-i18n-label="key" fills its aria-label; TX(key, ...args) gives a text to scripts.
// To add a language: put its code in LANGS, one more text in every list below, and an <li> in the language menu.
(function () {
  const LANGS = ["en", "pt"];
  const S = {   // key: [en, pt]
    title: ["Quadcrush · Close the square, crush the color", "Quadcrush · Feche o quadrado, exploda a cor"],
    desc: ["Quadcrush is an arcade puzzle for Android and iOS. Link pieces of the same color, close a square and clear the whole color from the board.",
      "Quadcrush é um puzzle arcade para Android e iOS. Conecte peças da mesma cor, feche um quadrado e limpe a cor inteira do tabuleiro."],
    "nav.connect": ["Connect", "Conecte"], "nav.bosses": ["Bosses", "Chefes"], "nav.daily": ["Daily", "Diário"], "nav.yours": ["Style", "Estilo"],
    download: ["Download", "Baixar"],
    "soon.big": ["COMING SOON", "EM BREVE"], "soon.where": ["for Android and iOS", "para Android e iOS"],
    "soon.phone": ["Quadcrush on a phone: a line closes a square and the whole color explodes", "Quadcrush no celular: uma linha fecha um quadrado e a cor inteira explode"],
    intro: ["A color puzzle<br>for Android", "Um puzzle de cores<br>para Android"],
    tagline: ["Close the square,<br><em>crush the color!</em>", "Feche o quadrado,<br><em>exploda a cor!</em>"],
    how: ["How it works", "Como funciona"],
    "hero.hit": ["Attack the boss {0}", "Atacar o chefe {0}"], "hero.count": ["BOSSES: {0} OF 8", "CHEFES: {0} DE 8"], "hero.all": ["8 BOSSES DOWN!", "8 CHEFES VENCIDOS!"],
    "hero.end": ["Now try it in the game", "Agora tente no jogo"],

    "connect.ghost": ["LINK", "LIGUE"],
    "connect.h": ["Link and close", "Conecte e feche"],
    "connect.p": ["Drag through pieces of the same color. Come back to a piece you already linked and the line closes a square: every piece of that color leaves the board.",
      "Arraste pelas peças da mesma cor. Volte a uma peça que já está na linha e ela fecha um quadrado: todas as peças daquela cor saem do tabuleiro."],
    "connect.try": ["This board is real. Play it.", "Este tabuleiro é de verdade. Jogue."],
    "hud.score": ["SCORE", "PONTOS"], "hud.squares": ["SQUARES", "QUADRADOS"], "hud.moves": ["MOVES", "JOGADAS"], "hud.sector": ["SECTOR {0}", "SETOR {0}"], "hud.best": ["BEST: SECTOR 9", "RECORDE: SETOR 9"], "hud.card": ["CARD {0}", "CARTA {0}"],
    "hud.shuf": ["SHUFFLE", "EMBARALHAR"], "hud.brush": ["BRUSH", "PINCEL"], "hud.undo": ["HOURGLASS", "AMPULHETA"], "hud.how": ["HOW TO PLAY", "COMO JOGAR"],
    "tip.start": ["Follow the white line", "Siga a linha branca"], "tip.line": ["Good! Now close a square", "Boa! Agora feche um quadrado"],
    "tip.loop": ["Square! The whole color is gone", "Square! A cor inteira saiu"], "tip.close": ["Let go to clear the color", "Solte para limpar a cor"], "tip.more": ["Close another one", "Feche mais um"],

    "run.h": ["Cards that break the rules", "Cartas que quebram as regras"],
    "run.p": ["A Run has no end. Fill the bar, open a pack and choose one of three cards: link diagonally, leave bombs, call lightning. A boss shows up every 3 sectors, and your best sector is saved. How far can you go?",
      "A Run não tem fim. Encha a barra, abra um pacote e escolha uma de três cartas: conecte na diagonal, deixe bombas, chame raios. A cada 3 setores vem um chefe, e o seu recorde fica gravado. Até onde você vai?"],
    "pack.open": ["Open the pack", "Abrir o pacote"], "pack.hint": ["Tap the pack to open it", "Toque no pacote para abrir"], "pack.flip": ["Now flip the cards", "Agora vire as cartas"], "pack.again": ["Open another", "Abrir outro"], "pack.card": ["Flip card {0}", "Virar carta {0}"],
    "r.c": ["COMMON", "COMUM"], "r.r": ["RARE", "RARA"], "r.e": ["EPIC", "ÉPICA"], "r.x": ["CURSED", "MALDITA"],

    "boss.ghost": ["BOSS", "CHEFE"],
    "boss.h": ["8 bosses, 8 rules", "8 chefes, 8 regras"],
    "boss.p": ["Each boss changes how the board works. Pick one to see what it does.", "Cada chefe muda o jeito de jogar. Escolha um para ver o que ele faz."],

    "daily.ghost": ["TODAY", "HOJE"],
    "daily.h": ["A new challenge every day", "Um desafio novo por dia"],
    "daily.p": ["The Daily is the same board for everyone. The Weekly is seven levels with a twist, and the last one is a boss. Share your score and dare your friends.",
      "O Diário é o mesmo tabuleiro para todo mundo. O Semanal são sete fases com uma regra especial, e a última é um chefe. Compartilhe seus pontos e desafie os amigos."],
    "daily.day": ["NEXT DAILY IN", "PRÓXIMO DIÁRIO EM"], "daily.week": ["NEXT WEEKLY IN", "PRÓXIMO SEMANAL EM"],
    "daily.dare": ["SHARE IT", "COMPARTILHAR"], "daily.next": ["Show another card design", "Ver outro modelo de cartão"],

    "yours.ghost": ["STYLE", "ESTILO"],
    "yours.h": ["Make it yours", "Do seu jeito"],
    "yours.p": ["Skins and backgrounds are bought with coins you win by playing. Play it your way!",
      "Skins e fundos são comprados com moedas que você ganha jogando. Jogue do seu jeito!"],
    "yours.skins": ["SKINS", "SKINS"], "yours.backs": ["BACKGROUNDS", "FUNDOS"],

    "get.ghost": ["PLAY", "JOGUE"],
    "get.h": ["Your turn", "Sua vez"], soon: ["coming soon", "em breve"],
    "get.p": ["Free to play. Premium removes the ads with a single purchase.", "Grátis para jogar. O Premium tira os anúncios com uma compra única."],
    "get.video": ["Quadcrush trailer", "Trailer do Quadcrush"], "get.soon": ["Video coming soon", "Vídeo em breve"],
    news: ["News", "Notícias"], privacy: ["Privacy", "Privacidade"], support: ["Support", "Suporte"], terms: ["Terms", "Termos"],
    "snd.on": ["Sound on", "Som ligado"], "snd.off": ["Sound off", "Som desligado"],
  };

  const known = (l) => LANGS.find((x) => (l || "").toLowerCase().startsWith(x));
  let saved = null; try { saved = localStorage.getItem("quadcrush-lang"); } catch (e) {}
  let lang = known(new URLSearchParams(location.search).get("lang")) || known(saved) || known(navigator.language) || "en";

  window.LANG = lang;
  window.TX = (k, ...a) => (S[k] ? S[k][LANGS.indexOf(lang)] : k).replace(/\{(\d)\}/g, (_, i) => a[i]);
  const apply = () => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
    const b = document.getElementById("langBtn"); if (b) b.textContent = lang.toUpperCase();
    document.querySelectorAll("#langList [data-lang]").forEach((li) => li.setAttribute("aria-selected", li.dataset.lang === lang));
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = TX(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-label]").forEach((el) => el.setAttribute("aria-label", TX(el.dataset.i18nLabel)));
    if (document.body.dataset.page) return;            // privacy, terms and news keep their own title
    document.title = TX("title");
    document.querySelector('meta[name="description"]').content = TX("desc");
  };
  window.setLang = (l) => {
    if (!LANGS.includes(l)) return;
    lang = l; window.LANG = l;
    try { localStorage.setItem("quadcrush-lang", l); } catch (e) {}
    apply(); dispatchEvent(new Event("langchange"));
  };
  apply();
  const b = document.getElementById("langBtn"), list = document.getElementById("langList");
  if (!b || !list) return;
  const show = (on) => { list.hidden = !on; b.setAttribute("aria-expanded", on); };
  const pick = (e) => { const li = e.target.closest("[data-lang]"); if (li) { setLang(li.dataset.lang); show(false); b.focus(); } };
  b.addEventListener("click", (e) => { e.stopPropagation(); show(list.hidden); });
  list.addEventListener("click", pick);
  list.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(e); } });
  addEventListener("click", () => show(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape") show(false); });
})();
