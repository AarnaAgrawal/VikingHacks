const PRACTICE_DASHBOARD_KEY = "starscholars_progress_v2";
const PRACTICE_STATS_KEY = "starscholars_practice_stats_v1";

const mathQuestions = {
    Algebra: [
        { q: "Solve for x: 2x + 5 = 13", a: "4", difficulty: 1 },
        { q: "Solve: 3x - 7 = 11", a: "6", difficulty: 2 },
        { q: "Solve: 4(x + 3) - 5 = 15", a: "2", difficulty: 3 },
        { q: "Solve: 5x - 2 = 3x + 10", a: "6", difficulty: 4 },
        { q: "Solve: 2x² - 8x + 6 = 0 (x > 0)", a: "3", difficulty: 5 }
    ],
    Fractions: [
        { q: "Simplify: 2/3 + 1/6", a: "5/6", difficulty: 1 },
        { q: "Simplify: 3/4 - 1/8", a: "5/8", difficulty: 2 },
        { q: "Simplify: 5/6 + 7/12", a: "17/12", difficulty: 3 },
        { q: "Simplify: 7/8 - 5/16", a: "9/16", difficulty: 4 },
        { q: "Simplify: (2/3) × (9/4)", a: "3/2", difficulty: 5 }
    ],
    "Word Problems": [
        { q: "A car travels 60 km in 1.5 hours. What is its speed?", a: "40", difficulty: 1 },
        { q: "If 3 pencils cost $1.20, how much do 5 pencils cost?", a: "2", difficulty: 2 },
        { q: "John has 3x + 5 apples. If he has 20 apples, what is x?", a: "5", difficulty: 3 },
        { q: "A train covers 180 km in 2 hours. How long will it take to travel 450 km at the same speed?", a: "5", difficulty: 4 },
        { q: "A tank fills 3/5 full in 4 hours. How long for the whole tank?", a: "20/3", difficulty: 5 }
    ],
    Decimals: [
        { q: "Add: 1.2 + 0.8", a: "2", difficulty: 1 },
        { q: "Subtract: 3.5 - 1.75", a: "1.75", difficulty: 2 },
        { q: "Multiply: 2.5 × 1.2", a: "3", difficulty: 3 },
        { q: "Divide: 7.2 ÷ 1.2", a: "6", difficulty: 4 },
        { q: "Solve: 0.25x = 1.5", a: "6", difficulty: 5 }
    ],
    Percentages: [
        { q: "What is 20% of 50?", a: "10", difficulty: 1 },
        { q: "What is 50% of 200?", a: "100", difficulty: 2 },
        { q: "30 is what percent of 120?", a: "25", difficulty: 3 },
        { q: "Increase 150 by 20%", a: "180", difficulty: 4 },
        { q: "Decrease 200 by 15%", a: "170", difficulty: 5 }
    ]
};

const readingQuestions = [
    { q: "What is the main idea? Daily reading improves vocabulary, comprehension, and focus.", options: ["Reading is boring", "Reading improves skills", "Reading is slow"], a: "Reading improves skills", difficulty: 1 },
    { q: "What can you infer? Sara studied daily and her grades improved over a month.", options: ["Studying daily helps grades", "Sara is lazy", "Studying hurts grades"], a: "Studying daily helps grades", difficulty: 2 },
    { q: "Which detail is correct? Plants need sunlight, water, and nutrients.", options: ["Plants grow without sunlight", "Soil is irrelevant", "Plants need sunlight, water, and nutrients"], a: "Plants need sunlight, water, and nutrients", difficulty: 3 },
    { q: "What can you infer? Students who review notes daily remember material better.", options: ["Reviewing notes daily improves memory", "Reviewing notes is useless", "Notes don't matter"], a: "Reviewing notes daily improves memory", difficulty: 4 },
    { q: "What is the main idea? Exercise boosts mental clarity and focus.", options: ["Exercise is tiring", "Exercise boosts focus", "Exercise is boring"], a: "Exercise boosts focus", difficulty: 5 }
];

const screens = {
    home: document.getElementById("practice-home"),
    topics: document.getElementById("practice-topics"),
    quiz: document.getElementById("practice-quiz")
};

const topicButtons = document.getElementById("topic-buttons");
const questionEl = document.getElementById("practice-question");
const optionsEl = document.getElementById("practice-options");
const inputEl = document.getElementById("practice-input");
const feedbackEl = document.getElementById("practice-feedback");
const modeLabelEl = document.getElementById("practice-current-mode");
const mathTimeEl = document.getElementById("practice-math-time");
const readingTimeEl = document.getElementById("practice-reading-time");
const correctTotalEl = document.getElementById("practice-correct-total");
const tipEl = document.getElementById("practice-tip");

let currentMode = "";
let currentTopic = "";
let currentQuestion = null;
let selectedAnswer = "";
let mathProgress = {};
let readingProgress = 1;

document.getElementById("practice-math-btn").addEventListener("click", () => startMode("math"));
document.getElementById("practice-reading-btn").addEventListener("click", () => startMode("reading"));
document.getElementById("topics-back-btn").addEventListener("click", () => showScreen("home"));
document.getElementById("practice-back-btn").addEventListener("click", quizBack);
document.getElementById("practice-submit-btn").addEventListener("click", submitAnswer);

renderStats();
renderTopics();

function showScreen(screen) {
    Object.values(screens).forEach((element) => element.classList.add("practice-hidden"));
    screens[screen].classList.remove("practice-hidden");
    feedbackEl.textContent = "Your feedback will show here.";
    feedbackEl.className = "form-feedback practice-feedback";
}

function startMode(mode) {
    currentMode = mode;
    selectedAnswer = "";
    if (mode === "math") {
        showScreen("topics");
        tipEl.textContent = "Pick a math topic and the questions will scale up as you keep answering.";
    } else {
        currentTopic = "";
        showScreen("quiz");
        tipEl.textContent = "Reading practice rotates through inference, detail, and main idea questions.";
        getQuestion();
    }
}

function renderTopics() {
    topicButtons.innerHTML = "";
    Object.keys(mathQuestions).forEach((topic) => {
        const button = document.createElement("button");
        button.className = "button button-ghost";
        button.type = "button";
        button.textContent = topic;
        button.addEventListener("click", () => {
            currentTopic = topic;
            showScreen("quiz");
            getQuestion();
        });
        topicButtons.appendChild(button);
    });
}

function getQuestion() {
    if (currentMode === "math") {
        currentQuestion = getNextMathQuestion(currentTopic || "Algebra");
        modeLabelEl.textContent = `Math · ${currentTopic}`;
        questionEl.textContent = currentQuestion.q;
        inputEl.classList.remove("practice-hidden");
        optionsEl.innerHTML = "";
        selectedAnswer = "";
    } else {
        currentQuestion = getNextReadingQuestion();
        modeLabelEl.textContent = "Reading Practice";
        questionEl.textContent = currentQuestion.q;
        inputEl.classList.add("practice-hidden");
        inputEl.value = "";
        renderOptions(currentQuestion.options);
    }
}

function getNextMathQuestion(topic) {
    const progress = mathProgress[topic] || 1;
    const pool = mathQuestions[topic].filter((question) => question.difficulty >= progress);
    const candidates = pool.length ? pool : mathQuestions[topic];
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    mathProgress[topic] = picked.difficulty + 1;
    return picked;
}

function getNextReadingQuestion() {
    const pool = readingQuestions.filter((question) => question.difficulty >= readingProgress);
    const candidates = pool.length ? pool : readingQuestions;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    readingProgress = picked.difficulty + 1;
    return picked;
}

function renderOptions(options) {
    optionsEl.innerHTML = "";
    selectedAnswer = "";
    options.forEach((option) => {
        const button = document.createElement("button");
        button.className = "button button-ghost practice-option";
        button.type = "button";
        button.textContent = option;
        button.addEventListener("click", () => selectOption(button, option));
        optionsEl.appendChild(button);
    });
}

function selectOption(button, option) {
    selectedAnswer = option;
    optionsEl.querySelectorAll("button").forEach((btn) => btn.classList.remove("selected"));
    button.classList.add("selected");
}

function submitAnswer() {
    const answer = currentMode === "math" ? inputEl.value.trim() : selectedAnswer;
    if (!answer) {
        feedbackEl.textContent = "Pick or type an answer first.";
        feedbackEl.className = "form-feedback practice-feedback is-error";
        return;
    }

    const correct = currentMode === "math"
        ? compareMathAnswers(answer, currentQuestion.a)
        : answer.toLowerCase() === currentQuestion.a.toLowerCase();

    if (correct) {
        feedbackEl.textContent = "Correct!";
        feedbackEl.className = "form-feedback practice-feedback is-success";
        updateStats(currentMode);
        logPracticeProgress();
        window.setTimeout(() => {
            if (currentMode === "math") inputEl.value = "";
            getQuestion();
        }, 700);
    } else {
        feedbackEl.textContent = "Try again.";
        feedbackEl.className = "form-feedback practice-feedback is-error";
    }
}

function compareMathAnswers(userAnswer, correctAnswer) {
    const userValue = normalizeAnswer(userAnswer);
    const correctValue = normalizeAnswer(correctAnswer);
    if (userValue === null || correctValue === null) {
        return userAnswer.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
    }
    return Math.abs(userValue - correctValue) < 0.001;
}

function normalizeAnswer(answer) {
    try {
        const cleaned = answer.trim();
        if (!cleaned) return null;
        if (cleaned.includes(" ")) {
            const [whole, fraction] = cleaned.split(" ");
            return Number(whole) + fractionToNumber(fraction);
        }
        if (cleaned.includes("/")) {
            return fractionToNumber(cleaned);
        }
        return Number(cleaned);
    } catch (error) {
        return null;
    }
}

function fractionToNumber(value) {
    const [numerator, denominator] = value.split("/").map(Number);
    if (!denominator) return null;
    return numerator / denominator;
}

function quizBack() {
    if (currentMode === "math") {
        showScreen("topics");
    } else {
        showScreen("home");
    }
}

function loadStats() {
    try {
        const raw = localStorage.getItem(PRACTICE_STATS_KEY);
        return raw ? JSON.parse(raw) : { math: 0, reading: 0, correct: 0 };
    } catch (error) {
        return { math: 0, reading: 0, correct: 0 };
    }
}

function saveStats(stats) {
    localStorage.setItem(PRACTICE_STATS_KEY, JSON.stringify(stats));
}

function updateStats(mode) {
    const stats = loadStats();
    stats[mode] += 1;
    stats.correct += 1;
    saveStats(stats);
    renderStats();
}

function renderStats() {
    const stats = loadStats();
    mathTimeEl.textContent = stats.math;
    readingTimeEl.textContent = stats.reading;
    correctTotalEl.textContent = stats.correct;
}

function logPracticeProgress() {
    try {
        const raw = localStorage.getItem(PRACTICE_DASHBOARD_KEY);
        const store = raw ? JSON.parse(raw) : createPracticeDashboardStore();

        if (currentMode === "math") {
            logPracticeMath(store);
        } else {
            logPracticeReading(store);
        }

        localStorage.setItem(PRACTICE_DASHBOARD_KEY, JSON.stringify(store));
    } catch (error) {
        console.error("Could not save practice progress", error);
    }
}

function logPracticeReading(store) {
    const session = {
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
        readingScore: 86,
        attentionScore: 76,
        onTask: 76,
        offTask: 14,
        transitional: 10,
        exercises: [
            {
                name: "Reading Practice",
                type: "Practice Reading",
                score: 86
            }
        ]
    };

    store.sessions.push(session);
    store.totalSessions = (store.totalSessions || 0) + 1;
    store.exerciseHistory = store.exerciseHistory || {};

    session.exercises.forEach((exercise) => {
        if (!store.exerciseHistory[exercise.name]) {
            store.exerciseHistory[exercise.name] = { type: exercise.type, scores: [], color: "#6caef2" };
        }
        store.exerciseHistory[exercise.name].scores.push(exercise.score);
    });
}

function logPracticeMath(store) {
    const today = new Date().toDateString();
    if (store.lastMathDate === today) {
    } else if (store.lastMathDate === new Date(Date.now() - 86400000).toDateString()) {
        store.mathStreak = (store.mathStreak || 0) + 1;
    } else {
        store.mathStreak = 1;
    }
    store.lastMathDate = today;

    const topic = currentTopic || "General Math";
    const score = 84;
    const session = {
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
        mathScore: score,
        problemsSolved: 1,
        correctAnswers: 1,
        avgTimeSeconds: 35,
        problems: [
            {
                topic,
                type: "Practice Math",
                score,
                correct: true
            }
        ]
    };

    store.mathSessions = store.mathSessions || [];
    store.mathTopics = store.mathTopics || {};
    store.mathSessions.push(session);
    store.totalMathSessions = (store.totalMathSessions || 0) + 1;

    if (!store.mathTopics[topic]) {
        store.mathTopics[topic] = { type: "Practice Math", scores: [], correct: 0, attempts: 0, color: "#60a5fa" };
    }
    store.mathTopics[topic].scores.push(score);
    store.mathTopics[topic].correct += 1;
    store.mathTopics[topic].attempts += 1;
}

function createPracticeDashboardStore() {
    return {
        sessions: [],
        exerciseHistory: {},
        totalSessions: 0,
        mathSessions: [],
        mathTopics: {},
        totalMathSessions: 0,
        mathStreak: 0,
        lastMathDate: null
    };
}
