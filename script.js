const ELEMENTS = [
  { symbol: "H", name: "Hidrogen" },
  { symbol: "He", name: "Heli" },
  { symbol: "Li", name: "Liti" },
  { symbol: "Be", name: "Beril·li" },
  { symbol: "B", name: "Bor" },
  { symbol: "C", name: "Carboni" },
  { symbol: "N", name: "Nitrogen" },
  { symbol: "O", name: "Oxigen" },
  { symbol: "F", name: "Fluor" },
  { symbol: "Ne", name: "Neó" },
  { symbol: "Na", name: "Sodi" },
  { symbol: "Mg", name: "Magnesi" },
  { symbol: "Al", name: "Alumini" },
  { symbol: "Si", name: "Silici" },
  { symbol: "P", name: "Fòsfor" },
  { symbol: "S", name: "Sofre" },
  { symbol: "Cl", name: "Clor" },
  { symbol: "Ar", name: "Argó" },
  { symbol: "K", name: "Potassi" },
  { symbol: "Ca", name: "Calci" },
  { symbol: "Fe", name: "Ferro" },
  { symbol: "Co", name: "Cobalt" },
  { symbol: "Ni", name: "Níquel" },
  { symbol: "Cu", name: "Coure" },
  { symbol: "Zn", name: "Zinc" },
  { symbol: "Ag", name: "Argent" },
  { symbol: "Au", name: "Or" },
  { symbol: "Hg", name: "Mercuri" },
  { symbol: "Pb", name: "Plom" },
  { symbol: "Sn", name: "Estany" },
  { symbol: "I", name: "Iode" },
  { symbol: "Br", name: "Brom" },
  { symbol: "Cr", name: "Crom" },
  { symbol: "Mn", name: "Manganès" },
  { symbol: "Pt", name: "Platí" },
  { symbol: "Ti", name: "Titani" },
  { symbol: "W", name: "Wolframi" },
  { symbol: "U", name: "Urani" },
  { symbol: "Ba", name: "Bari" },
  { symbol: "Sr", name: "Estronci" },
  { symbol: "Cs", name: "Cesi" },
  { symbol: "Rb", name: "Rubidi" },
  { symbol: "Pd", name: "Pal·ladi" },
  { symbol: "Xe", name: "Xenó" },
  { symbol: "Rn", name: "Radó" },
  { symbol: "As", name: "Arsènic" },
  { symbol: "Se", name: "Seleni" },
  { symbol: "Mo", name: "Molibdè" },
  { symbol: "Cd", name: "Cadmi" },
  { symbol: "Ga", name: "Gal·li" }
];

const UNIQUE_ELEMENTS = Array.from(
  new Map(ELEMENTS.map((element) => [element.symbol, element])).values()
);

const MODES = {
  "name-to-symbol": {
    title: "Relaciona cada nom amb el seu símbol.",
    tag: "Nom → símbol",
    label: "Quin és el símbol de...",
    promptKey: "name",
    optionKey: "symbol"
  },
  "symbol-to-name": {
    title: "Relaciona cada símbol amb el seu nom.",
    tag: "Símbol → nom",
    label: "A quin element correspon aquest símbol?",
    promptKey: "symbol",
    optionKey: "name"
  }
};

const state = {
  mode: "name-to-symbol",
  correct: 0,
  wrong: 0,
  streak: 0,
  bestStreak: 0,
  questionNumber: 1,
  currentQuestion: null,
  answered: false
};

const correctCountEl = document.querySelector("#correct-count");
const wrongCountEl = document.querySelector("#wrong-count");
const questionNumberEl = document.querySelector("#question-number");
const bestStreakEl = document.querySelector("#best-streak");
const modeTitleEl = document.querySelector("#mode-title");
const questionTagEl = document.querySelector("#question-tag");
const questionLabelEl = document.querySelector("#question-label");
const promptCardEl = document.querySelector("#prompt-card");
const feedbackEl = document.querySelector("#feedback");
const answersEl = document.querySelector("#answers");
const modeButtons = Array.from(document.querySelectorAll("[data-mode]"));
const nextButton = document.querySelector("#next-question");
const resetScoreButton = document.querySelector("#reset-score");

function shuffle(list) {
  const clone = [...list];

  for (let index = clone.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [clone[index], clone[swapIndex]] = [clone[swapIndex], clone[index]];
  }

  return clone;
}

function sampleWrongOptions(correctElement, optionKey) {
  return shuffle(
    UNIQUE_ELEMENTS.filter((element) => element.symbol !== correctElement.symbol).map(
      (element) => element[optionKey]
    )
  ).slice(0, 3);
}

function createQuestion() {
  const config = MODES[state.mode];
  const element = UNIQUE_ELEMENTS[Math.floor(Math.random() * UNIQUE_ELEMENTS.length)];
  const options = shuffle([
    element[config.optionKey],
    ...sampleWrongOptions(element, config.optionKey)
  ]);

  state.currentQuestion = {
    element,
    correctAnswer: element[config.optionKey],
    options
  };

  state.answered = false;
}

function renderScore() {
  correctCountEl.textContent = state.correct;
  wrongCountEl.textContent = state.wrong;
  questionNumberEl.textContent = state.questionNumber;
  bestStreakEl.textContent = state.bestStreak;
}

function renderMode() {
  const config = MODES[state.mode];
  modeTitleEl.textContent = config.title;
  questionTagEl.textContent = config.tag;
  questionLabelEl.textContent = config.label;

  modeButtons.forEach((button) => {
    const isActive = button.dataset.mode === state.mode;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
  });
}

function renderAnswers() {
  answersEl.innerHTML = "";

  state.currentQuestion.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer-button";
    button.textContent = option;
    button.addEventListener("click", () => handleAnswer(option));
    answersEl.appendChild(button);
  });
}

function renderQuestion() {
  const config = MODES[state.mode];
  promptCardEl.textContent = state.currentQuestion.element[config.promptKey];
  feedbackEl.textContent = "Selecciona una resposta per començar la ronda.";
  feedbackEl.className = "feedback";
  renderAnswers();
  renderScore();
}

function revealAnswers(selectedValue) {
  const buttons = Array.from(answersEl.querySelectorAll(".answer-button"));

  buttons.forEach((button) => {
    const isCorrect = button.textContent === state.currentQuestion.correctAnswer;
    const isSelected = button.textContent === selectedValue;

    button.disabled = true;

    if (isCorrect) {
      button.classList.add("is-correct");
      return;
    }

    if (isSelected) {
      button.classList.add("is-wrong");
    } else {
      button.classList.add("is-reveal");
    }
  });
}

function handleAnswer(selectedValue) {
  if (state.answered) {
    return;
  }

  const isCorrect = selectedValue === state.currentQuestion.correctAnswer;
  state.answered = true;

  if (isCorrect) {
    state.correct += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    feedbackEl.textContent = "Correcte. Bona resposta.";
    feedbackEl.className = "feedback is-correct";
  } else {
    state.wrong += 1;
    state.streak = 0;
    feedbackEl.textContent = `No és correcte. La resposta bona és ${state.currentQuestion.correctAnswer}.`;
    feedbackEl.className = "feedback is-wrong";
  }

  revealAnswers(selectedValue);
  renderScore();
}

function nextQuestion() {
  state.questionNumber += 1;
  createQuestion();
  renderQuestion();
}

function resetScore() {
  state.correct = 0;
  state.wrong = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.questionNumber = 1;
  createQuestion();
  renderQuestion();
}

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const nextMode = button.dataset.mode;

    if (!MODES[nextMode] || nextMode === state.mode) {
      return;
    }

    state.mode = nextMode;
    state.questionNumber = 1;
    state.streak = 0;
    renderMode();
    createQuestion();
    renderQuestion();
  });
});

nextButton.addEventListener("click", nextQuestion);
resetScoreButton.addEventListener("click", resetScore);

renderMode();
createQuestion();
renderQuestion();
