// Predefined default questions
const questions = [
  {
    question: "What does HTML stand for?",
    options: ["Hyper Text Markup Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language"],
    answer: "Hyper Text Markup Language"
  },
  {
    question: "Which language is used for styling web pages?",
    options: ["HTML", "JQuery", "CSS"],
    answer: "CSS"
  },
  {
    question: "What does JavaScript add to websites?",
    options: ["Structure", "Style", "Interactivity"],
    answer: "Interactivity"
  },
  {
    question: "Which tag is used to link CSS?",
    options: ["<script>", "<link>", "<style>"],
    answer: "<link>"
  },
  {
    question: "Who created JavaScript?",
    options: ["Mozilla", "Netscape", "Google"],
    answer: "Netscape"
  }
];

// Quiz state variables
let currentQuestion = 0;
let score = 0;
let timeLeft = 15;
let timer;
let customQuiz = [];
let isCustom = false;

// DOM elements
const questionBox = document.getElementById("question");
const optionsBox = document.getElementById("options");
const nextBtn = document.getElementById("next-btn");
const scoreDisplay = document.getElementById("score");
const timerDisplay = document.getElementById("timer");
const resultBox = document.getElementById("result-box");
const finalScore = document.getElementById("final-score");
const highScoreDisplay = document.getElementById("high-score");
const progress = document.getElementById("progress");
const correctSound = document.getElementById("correct-sound");
const wrongSound = document.getElementById("wrong-sound");

// Start the quiz timer
function startTimer() {
  timeLeft = 15;
  timerDisplay.textContent = `Time: ${timeLeft}`;
  timer = setInterval(() => {
    timeLeft--;
    timerDisplay.textContent = `Time: ${timeLeft}`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      lockOptions();
    }
  }, 1000);
}

// Display a question (default or custom)
function showQuestion() {
  clearInterval(timer);
  startTimer();

  const q = isCustom ? customQuiz[currentQuestion] : questions[currentQuestion];
  questionBox.innerHTML = `<div class="fade-in">${q.question}</div>`;
  optionsBox.innerHTML = "";

  q.options.forEach(option => {
    const btn = document.createElement("button");
    btn.classList.add("option-btn");
    btn.textContent = option;
    btn.onclick = () => checkAnswer(btn, q.answer);
    optionsBox.appendChild(btn);
  });

  updateProgress();
}

// Handle answer check
function checkAnswer(btn, correctAnswer) {
  clearInterval(timer);
  const allBtns = document.querySelectorAll(".option-btn");
  allBtns.forEach(b => b.disabled = true);

  if (btn.textContent === correctAnswer) {
    btn.classList.add("correct");
    score++;
    correctSound.play();
  } else {
    btn.classList.add("wrong");
    wrongSound.play();
    allBtns.forEach(b => {
      if (b.textContent === correctAnswer) b.classList.add("correct");
    });
  }

  scoreDisplay.textContent = `Score: ${score}`;
}

// Lock all options when time runs out or answered
function lockOptions() {
  const allBtns = document.querySelectorAll(".option-btn");
  allBtns.forEach(b => {
    b.disabled = true;
    if (b.textContent === (isCustom ? customQuiz[currentQuestion].answer : questions[currentQuestion].answer)) {
      b.classList.add("correct");
    }
  });
}

// Next button click event
nextBtn.addEventListener("click", () => {
  currentQuestion++;
  const total = isCustom ? customQuiz.length : questions.length;
  if (currentQuestion < total) {
    showQuestion();
  } else {
    endQuiz();
  }
});

// End the quiz and show results
function endQuiz() {
  document.getElementById("quiz-box").classList.add("hidden");
  resultBox.classList.remove("hidden");
  finalScore.textContent = `${score} / ${(isCustom ? customQuiz.length : questions.length)}`;

  const prevHigh = localStorage.getItem("highScore") || 0;
  if (score > prevHigh) {
    localStorage.setItem("highScore", score);
  }
  highScoreDisplay.textContent = localStorage.getItem("highScore");
}

// Update progress bar
function updateProgress() {
  const total = isCustom ? customQuiz.length : questions.length;
  const percent = ((currentQuestion) / total) * 100;
  progress.style.width = `${percent}%`;
}

// Dark mode toggle
document.getElementById("theme-switch").addEventListener("change", function () {
  document.body.classList.toggle("dark");
});

// Navigation between sections
function showSection(section) {
  document.getElementById("quiz-box").classList.add("hidden");
  document.getElementById("result-box").classList.add("hidden");
  document.getElementById("create-box").classList.add("hidden");

  if (section === "quiz") {
    document.getElementById("quiz-box").classList.remove("hidden");
    isCustom = false;
    currentQuestion = 0;
    score = 0;
    showQuestion();
  } else if (section === "create") {
    document.getElementById("create-box").classList.remove("hidden");
    buildInitialQuestionForm();
  }
}

// Create quiz form generation
function buildInitialQuestionForm() {
  const container = document.getElementById("question-container");
  container.innerHTML = ""; // Clear previous
  addQuestion(); // Start with one
}

// Add a new question block in form
function addQuestion() {
  const index = document.querySelectorAll(".question-block").length;
  const container = document.getElementById("question-container");

  const block = document.createElement("div");
  block.classList.add("question-block");
  block.innerHTML = `
    <h4>Question ${index + 1}</h4>
    <input type="text" placeholder="Enter question" class="q-text" required>
    <input type="text" placeholder="Option A" class="opt" required>
    <input type="text" placeholder="Option B" class="opt" required>
    <input type="text" placeholder="Option C" class="opt" required>
    <input type="text" placeholder="Correct Answer (A, B, or C)" class="answer" required>
    <hr/>
  `;
  container.appendChild(block);
}

// Handle quiz form submission
document.getElementById("quiz-form").addEventListener("submit", function (e) {
  e.preventDefault();

  const title = document.getElementById("quiz-title").value;
  const questionsBlocks = document.querySelectorAll(".question-block");

  const newQuiz = [];

  questionsBlocks.forEach(block => {
    const qText = block.querySelector(".q-text").value;
    const opts = block.querySelectorAll(".opt");
    const answer = block.querySelector(".answer").value.toUpperCase();

    const options = [opts[0].value, opts[1].value, opts[2].value];
    const correct = options[answer.charCodeAt(0) - 65];

    newQuiz.push({
      question: qText,
      options: options,
      answer: correct
    });
  });

  localStorage.setItem("customQuiz", JSON.stringify(newQuiz));
  alert("✅ Custom Quiz Saved!");
});

// Start the custom quiz
function startCustomQuiz() {
  const savedQuiz = localStorage.getItem("customQuiz");
  if (!savedQuiz) {
    alert("⚠️ No custom quiz found. Please create one first.");
    return;
  }

  customQuiz = JSON.parse(savedQuiz);
  isCustom = true;
  currentQuestion = 0;
  score = 0;

  document.getElementById("create-box").classList.add("hidden");
  document.getElementById("quiz-box").classList.remove("hidden");
  showQuestion();
}

// Start with default quiz section
showQuestion();



