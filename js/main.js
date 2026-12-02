const QUIZ = [
  {
    q: "Num tempo livre perfeito, você prefere...",
    options: [
      ["Mexer, testar e descobrir como as coisas funcionam.", "tech"],
      ["Conversar, cuidar e estar perto de quem precisa.", "care"],
      ["Criar algo: desenho, texto, vídeo, música ou foto.", "create"],
      ["Organizar uma ideia, um grupo ou uma causa.", "social"]
    ]
  },
  {
    q: "Na escola, o que mais te puxa?",
    options: [
      ["Ciências, matemática, jogos e informática.", "tech"],
      ["Biologia, educação física e projetos de cuidado.", "care"],
      ["Artes, línguas, literatura e comunicação.", "create"],
      ["História, debates, liderança e comunidade.", "social"]
    ]
  },
  {
    q: "Um problema que você não consegue ignorar:",
    options: [
      ["Gente sem acesso a conhecimento e tecnologia.", "tech"],
      ["Pessoas sofrendo sem escuta e sem cuidado.", "care"],
      ["Histórias e talentos que quase ninguém vê.", "create"],
      ["Injustiça, preconceito e direitos negados.", "social"]
    ]
  },
  {
    q: "Você rende melhor quando...",
    options: [
      ["Concentra num desafio e vai até resolver.", "tech"],
      ["Está em contato com outras pessoas.", "care"],
      ["Tem liberdade para experimentar e se expressar.", "create"],
      ["Trabalha em equipe por um objetivo comum.", "social"]
    ]
  },
  {
    q: "O que te dá uma ponta de orgulho?",
    options: [
      ["Aprender ou explicar uma coisa difícil.", "tech"],
      ["Alguém se sentir melhor porque você estava ali.", "care"],
      ["Uma ideia sua ganhar forma.", "create"],
      ["Ver um grupo caminhar junto por algo justo.", "social"]
    ]
  },
  {
    q: "Qual frase combina mais com você agora?",
    options: [
      ["Eu quero construir coisas que funcionem.", "tech"],
      ["Eu quero cuidar de vidas.", "care"],
      ["Eu quero contar, criar e me expressar.", "create"],
      ["Eu quero abrir caminho para mais gente.", "social"]
    ]
  }
];

const RESULTS = {
  tech: {
    title: "Tecnologia e ciências",
    text: "Você se anima quando entende, testa e resolve. Informática, ciências da natureza, engenharias, jogos, dados e pesquisa podem conversar com esse jeito. Comece pelo que já te dá curiosidade na escola e em projetos pequenos."
  },
  care: {
    title: "Saúde e cuidado",
    text: "Você se reconhece perto das pessoas. Saúde, psicologia, educação, assistência social e cuidado comunitário combinam com essa força. Cuidar dos outros também pede cuidar de você."
  },
  create: {
    title: "Comunicação, cultura e artes",
    text: "Você pensa em imagens, palavras, som e histórias. Comunicação, design, audiovisual, letras, música e artes são caminhos para experimentar. O seu jeito de ver o mundo já é uma ferramenta."
  },
  social: {
    title: "Direitos, educação e liderança",
    text: "Você se move quando o assunto é gente, justiça e coletivo. Direito, ciências sociais, gestão, educação e projetos comunitários podem fazer sentido. Liderar também é escutar."
  }
};

function initMenu() {
  const page = document.body.dataset.page || "";
  const themes = new Set(["cyberbullying", "saude-mental", "identidade", "orientacao", "violencia", "saude"]);
  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === page) link.setAttribute("aria-current", "page");
  });
  if (themes.has(page)) document.querySelector(".sub-toggle")?.classList.add("is-current");

  const bar = document.querySelector(".topbar");
  const toggle = document.querySelector(".nav-toggle");
  if (!bar || !toggle) return;

  const closeAll = () => {
    bar.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
    document.querySelectorAll(".has-sub.open").forEach((item) => {
      item.classList.remove("open");
      item.querySelector(".sub-toggle")?.setAttribute("aria-expanded", "false");
    });
  };

  toggle.addEventListener("click", () => {
    const open = bar.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  });

  document.querySelectorAll(".sub-toggle").forEach((button) => {
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      const item = button.closest(".has-sub");
      const open = item.classList.toggle("open");
      button.setAttribute("aria-expanded", String(open));
    });
  });

  document.addEventListener("click", (event) => {
    if (!bar.contains(event.target)) closeAll();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeAll();
  });

  bar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.matchMedia("(max-width: 1120px)").matches) closeAll();
    });
  });
}

function initQuiz() {
  const root = document.getElementById("quiz");
  if (!root) return;

  const questionEl = root.querySelector("[data-q]");
  const optionsEl = root.querySelector("[data-opts]");
  const bar = root.querySelector("[data-bar]");
  const count = root.querySelector("[data-count]");
  const result = root.querySelector("[data-result]");
  const back = root.querySelector("[data-back]");
  let step = 0;
  const scores = { tech: 0, care: 0, create: 0, social: 0 };
  const answers = [];

  function render() {
    result.hidden = true;
    questionEl.hidden = false;
    optionsEl.hidden = false;
    const item = QUIZ[step];
    questionEl.textContent = item.q;
    count.textContent = "Pergunta " + (step + 1) + " de " + QUIZ.length;
    bar.style.width = (step / QUIZ.length) * 100 + "%";
    optionsEl.replaceChildren();
    item.options.forEach(([label, key], index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "opt";
      button.textContent = label;
      if (answers[step] === index) button.classList.add("is-picked");
      button.addEventListener("click", () => {
        if (answers[step] !== undefined) {
          scores[item.options[answers[step]][1]] -= 1;
        }
        answers[step] = index;
        scores[key] += 1;
        step += 1;
        if (step >= QUIZ.length) showResult();
        else render();
      });
      optionsEl.appendChild(button);
    });
    back.hidden = step === 0;
  }

  function addParagraph(parent, text) {
    const p = document.createElement("p");
    p.textContent = text;
    parent.appendChild(p);
  }

  function showResult() {
    questionEl.hidden = true;
    optionsEl.hidden = true;
    back.hidden = true;
    result.hidden = false;
    bar.style.width = "100%";
    count.textContent = "Seu ponto de partida";
    const ranking = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const info = RESULTS[ranking[0][0]];
    const second = RESULTS[ranking[1][0]];
    result.replaceChildren();
    const title = document.createElement("h3");
    title.textContent = info.title;
    result.appendChild(title);
    addParagraph(result, info.text);
    if (ranking[1][1] >= ranking[0][1] - 1) {
      addParagraph(result, "Você também chegou perto de " + second.title.toLowerCase() + ". Dá para misturar os dois caminhos.");
    }
    addParagraph(result, "Isso não é um teste profissional e não decide o seu futuro. É um espelho para começar a conversa com você, com a escola e com alguém de confiança.");
    const actions = document.createElement("div");
    actions.className = "form-actions";
    const restart = document.createElement("button");
    restart.type = "button";
    restart.className = "btn-gold";
    restart.dataset.restart = "true";
    restart.textContent = "Refazer";
    const help = document.createElement("a");
    help.className = "btn-ghost";
    help.href = "saude-mental.html";
    help.textContent = "Se a escolha apertar, peça apoio";
    actions.append(restart, help);
    result.appendChild(actions);
  }

  back.addEventListener("click", () => {
    if (step === 0) return;
    step -= 1;
    render();
  });

  root.addEventListener("click", (event) => {
    if (!event.target.closest("[data-restart]")) return;
    step = 0;
    answers.length = 0;
    Object.keys(scores).forEach((key) => {
      scores[key] = 0;
    });
    render();
  });

  render();
}

function initMirror() {
  const form = document.getElementById("retrato-form");
  const out = document.getElementById("retrato");
  if (!form || !out) return;
  const key = "tmj-retrato-v1";
  const fields = ["qualidade", "historia", "sonho"];

  function paint(data) {
    out.hidden = false;
    out.replaceChildren();
    const title = document.createElement("h3");
    title.textContent = "Meu retrato";
    out.appendChild(title);
    [
      ["Uma qualidade minha", data.qualidade],
      ["Da minha história", data.historia],
      ["Um sonho que eu cuido", data.sonho]
    ].forEach(([label, value]) => {
      if (!value) return;
      const p = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = label;
      p.append(strong, document.createTextNode(": " + value));
      out.appendChild(p);
    });
    const note = document.createElement("p");
    note.className = "fine";
    note.textContent = "Isso fica só neste navegador, neste aparelho. Nada é enviado para a internet.";
    out.appendChild(note);
  }

  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved) {
      fields.forEach((field) => {
        if (saved[field]) form.elements[field].value = saved[field];
      });
      paint(saved);
    }
  } catch (error) {
    /* armazenamento pode estar bloqueado */
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = {};
    fields.forEach((field) => {
      data[field] = form.elements[field].value.trim();
    });
    if (!data.qualidade && !data.historia && !data.sonho) {
      out.hidden = false;
      out.replaceChildren();
      const p = document.createElement("p");
      p.textContent = "Escreve pelo menos uma frase. Pode ser curta.";
      out.appendChild(p);
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      /* segue sem salvar */
    }
    paint(data);
  });

  document.getElementById("retrato-limpar")?.addEventListener("click", () => {
    form.reset();
    out.hidden = true;
    out.replaceChildren();
    try {
      localStorage.removeItem(key);
    } catch (error) {
      /* segue sem apagar */
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMenu();
  initQuiz();
  initMirror();
});
