const FOCUS_KEY = "starscholars_focus_v1";
const DASHBOARD_KEY = "starscholars_progress_v2";

const taskInput = document.getElementById("focus-task");
const lengthSelect = document.getElementById("focus-length");
const modeSelect = document.getElementById("focus-mode");
const feedbackBox = document.getElementById("focus-feedback");
const timerBox = document.getElementById("focus-timer");
const timerNote = document.getElementById("focus-timer-note");
const liveStatus = document.getElementById("focus-live-status");
const coachList = document.getElementById("focus-coach-list");

const scoreBox = document.getElementById("focus-score");
const scoreNote = document.getElementById("focus-score-note");
const sessionCountBox = document.getElementById("focus-session-count");
const onTaskBox = document.getElementById("focus-on-task");
const distractionBox = document.getElementById("focus-distractions");

const historyEmpty = document.getElementById("focus-history-empty");
const historyTable = document.getElementById("focus-history-table");
const historyBody = document.getElementById("focus-history-body");

let timerId = null;
let startedAt = null;
let pausedAt = null;
let targetSeconds = Number(lengthSelect.value) * 60;
let remainingSeconds = targetSeconds;
let currentSession = createCurrentSession();
let lineChart = null;
let donutChart = null;

document.getElementById("focus-start-btn").addEventListener("click", startSession);
document.getElementById("focus-pause-btn").addEventListener("click", pauseSession);
document.getElementById("focus-end-btn").addEventListener("click", endSession);
document.getElementById("focus-reset-btn").addEventListener("click", resetCurrentSession);
document.getElementById("focus-on-track-btn").addEventListener("click", () => markEvent("on-track"));
document.getElementById("focus-drift-btn").addEventListener("click", () => markEvent("drift"));
document.getElementById("focus-break-btn").addEventListener("click", () => markEvent("break"));
lengthSelect.addEventListener("change", handleLengthChange);

initCharts();
renderFocusPage();

function createCurrentSession() {
    return {
        task: taskInput.value.trim() || "Focus session",
        mode: modeSelect.value,
        plannedMinutes: Number(lengthSelect.value),
        onTrack: 0,
        drifts: 0,
        breaks: 0,
        paused: false
    };
}

function loadFocusStore() {
    try {
        const raw = localStorage.getItem(FOCUS_KEY);
        return raw ? JSON.parse(raw) : { sessions: [] };
    } catch (error) {
        return { sessions: [] };
    }
}

function saveFocusStore(store) {
    localStorage.setItem(FOCUS_KEY, JSON.stringify(store));
}

function handleLengthChange() {
    if (timerId) {
        return;
    }
    targetSeconds = Number(lengthSelect.value) * 60;
    remainingSeconds = targetSeconds;
    timerBox.textContent = formatTime(remainingSeconds);
    timerNote.textContent = `Your next session is set for ${lengthSelect.value} minutes.`;
    currentSession = createCurrentSession();
}

function startSession() {
    if (timerId && !currentSession.paused) {
        setFeedback("Your focus session is already running.");
        return;
    }

    if (!taskInput.value.trim()) {
        setFeedback("Add a task first so the session has a clear goal.", true);
        return;
    }

    currentSession.task = taskInput.value.trim();
    currentSession.mode = modeSelect.value;
    currentSession.plannedMinutes = Number(lengthSelect.value);

    if (!startedAt) {
        startedAt = Date.now();
    } else if (pausedAt) {
        startedAt += Date.now() - pausedAt;
        pausedAt = null;
    }

    currentSession.paused = false;
    liveStatus.textContent = "Running";
    timerNote.textContent = `Working on: ${currentSession.task}`;
    setFeedback("Session started. Mark drift whenever your attention slips.");
    updateCoachList();

    window.clearInterval(timerId);
    timerId = window.setInterval(() => {
        remainingSeconds = Math.max(0, targetSeconds - Math.floor((Date.now() - startedAt) / 1000));
        timerBox.textContent = formatTime(remainingSeconds);
        updateCurrentScore();
        if (remainingSeconds === 0) {
            endSession();
        }
    }, 1000);
}

function pauseSession() {
    if (!timerId) {
        setFeedback("Start a session before trying to pause it.", true);
        return;
    }

    if (currentSession.paused) {
        startSession();
        return;
    }

    window.clearInterval(timerId);
    timerId = null;
    pausedAt = Date.now();
    currentSession.paused = true;
    liveStatus.textContent = "Paused";
    timerNote.textContent = "Session paused. Start again when you are ready.";
    setFeedback("Session paused.");
}

function markEvent(type) {
    if (!startedAt) {
        setFeedback("Start a session first so the tracker has something to record.", true);
        return;
    }

    if (type === "on-track") {
        currentSession.onTrack += 1;
        setFeedback("Marked as on track.");
    }

    if (type === "drift") {
        currentSession.drifts += 1;
        setFeedback("Marked a drift. Reset and get back to one step.");
    }

    if (type === "break") {
        currentSession.breaks += 1;
        setFeedback("Marked a short break.");
    }

    updateCurrentScore();
    updateCoachList();
}

function endSession() {
    if (!startedAt) {
        setFeedback("There is no active session to save yet.", true);
        return;
    }

    if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
    }

    const elapsedSeconds = Math.max(60, targetSeconds - remainingSeconds);
    const elapsedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
    const onTaskPct = clamp(Math.round(100 - currentSession.drifts * 14 - currentSession.breaks * 6 + currentSession.onTrack * 4), 35, 98);
    const offTaskPct = clamp(currentSession.drifts * 10, 0, 50);
    const transitional = Math.max(0, 100 - onTaskPct - offTaskPct);
    const score = clamp(Math.round(onTaskPct - currentSession.breaks * 2 + currentSession.onTrack * 3), 40, 99);

    const completedSession = {
        task: currentSession.task,
        mode: currentSession.mode,
        plannedMinutes: currentSession.plannedMinutes,
        elapsedMinutes,
        score,
        onTaskPct,
        offTaskPct,
        transitional,
        drifts: currentSession.drifts,
        breaks: currentSession.breaks,
        onTrack: currentSession.onTrack,
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })
    };

    const store = loadFocusStore();
    store.sessions.unshift(completedSession);
    saveFocusStore(store);
    pushFocusToDashboard(completedSession);

    setFeedback("Session saved. Your dashboard has been updated.");
    resetCurrentSession(false);
    renderFocusPage();
}

function resetCurrentSession(keepFeedback = true) {
    if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
    }

    startedAt = null;
    pausedAt = null;
    targetSeconds = Number(lengthSelect.value) * 60;
    remainingSeconds = targetSeconds;
    currentSession = createCurrentSession();
    timerBox.textContent = formatTime(remainingSeconds);
    timerNote.textContent = "No session is running yet.";
    liveStatus.textContent = "Ready";
    updateCurrentScore();
    updateCoachList();

    if (keepFeedback) {
        setFeedback("Current session cleared.");
    }
}

function updateCurrentScore() {
    const currentScore = clamp(Math.round(100 - currentSession.drifts * 14 - currentSession.breaks * 5 + currentSession.onTrack * 4), 0, 100);
    scoreBox.textContent = `${currentScore}%`;
    scoreNote.textContent = currentSession.drifts
        ? "A few drifts were marked, so slow down and narrow the task."
        : "Your current session looks steady.";
}

function updateCoachList() {
    const tips = [];

    if (currentSession.task) {
        tips.push(`Task: ${currentSession.task}`);
    }

    if (currentSession.drifts === 0) {
        tips.push("You have not marked any drifts yet. Stay with one small step.");
    } else {
        tips.push(`Drifts marked: ${currentSession.drifts}. Try hiding extra tabs or notifications for the next stretch.`);
    }

    if (currentSession.breaks > 0) {
        tips.push(`Breaks marked: ${currentSession.breaks}. Keep breaks short so it is easier to return.`);
    } else {
        tips.push("If you need a reset, mark a short break instead of abandoning the whole session.");
    }

    tips.push(`Mode: ${formatMode(currentSession.mode)}. Keep the next ${lengthSelect.value} minutes simple and specific.`);
    renderList(coachList, tips);
}

function renderFocusPage() {
    const store = loadFocusStore();
    const sessions = store.sessions || [];

    sessionCountBox.textContent = sessions.length;
    onTaskBox.textContent = `${sessions.reduce((sum, session) => sum + (session.elapsedMinutes || 0), 0)}m`;
    distractionBox.textContent = sessions.reduce((sum, session) => sum + (session.drifts || 0), 0);

    if (!sessions.length) {
        historyEmpty.style.display = "block";
        historyTable.style.display = "none";
    } else {
        historyEmpty.style.display = "none";
        historyTable.style.display = "table";
        historyBody.innerHTML = "";
        sessions.slice(0, 6).forEach((session) => {
            historyBody.innerHTML += `<tr>
                <td>${session.task}</td>
                <td>${formatMode(session.mode)}</td>
                <td>${session.score}%</td>
                <td>${session.elapsedMinutes}m</td>
                <td>${session.drifts}</td>
            </tr>`;
        });
    }

    updateCharts(sessions);
}

function initCharts() {
    Chart.defaults.color = "#6a7891";
    Chart.defaults.font.family = "Sora, sans-serif";
    Chart.defaults.font.size = 11;

    lineChart = new Chart(document.getElementById("focus-line-chart"), {
        type: "line",
        data: {
            labels: [],
            datasets: [{
                label: "Focus Score",
                data: [],
                borderColor: "#6caef2",
                backgroundColor: "rgba(108,174,242,0.12)",
                pointBackgroundColor: "#183a6b",
                pointRadius: 4,
                tension: 0.35,
                fill: true,
                borderWidth: 2.5
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { color: "rgba(13,32,61,0.06)" }, border: { display: false } },
                y: { min: 0, max: 100, grid: { color: "rgba(13,32,61,0.06)" }, border: { display: false }, ticks: { callback: (value) => `${value}%` } }
            }
        }
    });

    donutChart = new Chart(document.getElementById("focus-donut-chart"), {
        type: "doughnut",
        data: {
            labels: ["On Task", "Off Task", "Transitional"],
            datasets: [{
                data: [100, 0, 0],
                backgroundColor: ["#6caef2", "#2c5a99", "#b8dcff"],
                borderColor: "#f5f9ff",
                borderWidth: 3
            }]
        },
        options: {
            cutout: "68%",
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: { padding: 12, boxWidth: 10, boxHeight: 10 }
                }
            }
        }
    });
}

function updateCharts(sessions) {
    if (!sessions.length) {
        lineChart.data.labels = [];
        lineChart.data.datasets[0].data = [];
        donutChart.data.datasets[0].data = [100, 0, 0];
        lineChart.update();
        donutChart.update();
        return;
    }

    const ordered = [...sessions].reverse();
    lineChart.data.labels = ordered.map((_, index) => `S${index + 1}`);
    lineChart.data.datasets[0].data = ordered.map((session) => session.score);
    lineChart.update();

    const latest = sessions[0];
    donutChart.data.datasets[0].data = [latest.onTaskPct, latest.offTaskPct, latest.transitional];
    donutChart.update();
}

function pushFocusToDashboard(session) {
    try {
        const raw = localStorage.getItem(DASHBOARD_KEY);
        const store = raw ? JSON.parse(raw) : createDashboardStore();
        const entry = {
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
            readingScore: session.score,
            attentionScore: session.onTaskPct,
            onTask: session.onTaskPct,
            offTask: session.offTaskPct,
            transitional: session.transitional,
            exercises: [
                { name: "Focus Session", type: "Focus", score: session.score },
                { name: "Attention Balance", type: "Focus", score: session.onTaskPct }
            ]
        };

        store.sessions = store.sessions || [];
        store.exerciseHistory = store.exerciseHistory || {};
        store.sessions.push(entry);
        store.totalSessions = (store.totalSessions || 0) + 1;

        entry.exercises.forEach((exercise) => {
            if (!store.exerciseHistory[exercise.name]) {
                store.exerciseHistory[exercise.name] = { type: exercise.type, scores: [], color: "#6caef2" };
            }
            store.exerciseHistory[exercise.name].scores.push(exercise.score);
        });

        localStorage.setItem(DASHBOARD_KEY, JSON.stringify(store));
    } catch (error) {
        console.error("Could not save focus progress", error);
    }
}

function createDashboardStore() {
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

function renderList(element, items) {
    element.innerHTML = "";
    items.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        element.appendChild(li);
    });
}

function setFeedback(text, isError = false) {
    feedbackBox.textContent = text;
    feedbackBox.className = isError ? "form-feedback is-error" : "form-feedback is-success";
}

function formatTime(totalSeconds) {
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function formatMode(mode) {
    return mode.replace("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
