const MATH_DASHBOARD_KEY = "starscholars_progress_v2";

const mathSource = document.getElementById("math-source");
const mathCleanedText = document.getElementById("math-cleaned-text");
const mathAnswerText = document.getElementById("math-answer-text");
const mathStatsList = document.getElementById("math-stats-list");
const mathLogList = document.getElementById("math-log-list");

const mathExample = "A school fundraiser sold 48 tickets on Friday and 67 tickets on Saturday. Each ticket cost $12. How much money did the fundraiser make altogether?";

document.getElementById("math-breakdown-btn").addEventListener("click", runBreakdown);
document.getElementById("math-numbers-btn").addEventListener("click", runNumbers);
document.getElementById("math-strategy-btn").addEventListener("click", runStrategy);
document.getElementById("math-check-btn").addEventListener("click", runQuickCheck);
document.getElementById("math-answer-btn").addEventListener("click", runAnswerFinder);
document.getElementById("math-example-btn").addEventListener("click", () => {
    mathSource.value = mathExample;
    runBreakdown();
});
document.getElementById("math-clear-btn").addEventListener("click", clearMathWorkspace);
mathSource.addEventListener("input", resetMathOutputs);

function runBreakdown() {
    const text = getMathText();
    if (!text) return;

    const cleaned = cleanMathText(text);
    mathCleanedText.textContent = cleaned;
    renderList(mathLogList, [
        "Read the problem once all the way through.",
        "Underline what you are trying to find.",
        "Notice which numbers go together before you calculate."
    ]);
    logMathProgress("Problem Breakdown", 82);
}

function runNumbers() {
    const text = getMathText();
    if (!text) return;

    const numbers = extractNumbers(text);
    const units = extractUnits(text);
    const clues = detectClues(text);

    renderList(mathStatsList, [
        numbers.length ? `Numbers: ${numbers.join(", ")}` : "No numbers were found.",
        units.length ? `Units: ${units.join(", ")}` : "No clear units were found.",
        clues.length ? `Clues: ${clues.join(", ")}` : "No strong operation clues were found."
    ]);
    renderList(mathLogList, [
        "Ask which numbers belong in the same step.",
        "Check whether you need one operation or two.",
        "Keep the units in mind while solving."
    ]);
    logMathProgress("Key Numbers", 78);
}

function runStrategy() {
    const text = getMathText();
    if (!text) return;

    const strategy = chooseStrategy(text);
    mathCleanedText.textContent = strategy.cleaned;
    renderList(mathStatsList, strategy.notes);
    renderList(mathLogList, strategy.steps);
    logMathProgress("Strategy Coach", 84);
}

function runQuickCheck() {
    const text = getMathText();
    if (!text) return;

    const check = buildQuickCheck(text);
    renderList(mathLogList, [
        check.question,
        check.hint,
        "If you can answer that, you are ready to solve."
    ]);
    logMathProgress("Quick Check", 80);
}

function runAnswerFinder() {
    const text = getMathText();
    if (!text) return;

    const solved = findAnswer(text);
    mathAnswerText.textContent = solved.answer;
    renderList(mathLogList, solved.steps);
    renderList(mathStatsList, solved.notes);
    logMathProgress("Answer Finder", solved.score);
}

function getMathText() {
    const text = mathSource.value.trim();
    if (!text) {
        mathCleanedText.textContent = "Paste a math problem first.";
        mathAnswerText.textContent = "Your answer will appear here when the problem is simple enough to solve automatically.";
        renderList(mathStatsList, ["Add a word problem, directions, or notes to use the math tools."]);
        renderList(mathLogList, ["Once you paste a problem, the math tools will help you sort it out."]);
        return "";
    }
    return text;
}

function cleanMathText(text) {
    return text
        .replace(/\baltogether\b/gi, "in total")
        .replace(/\bhow much money did\b/gi, "find the total money earned by")
        .replace(/\bhow many\b/gi, "find the total number of")
        .replace(/\bhow much\b/gi, "find the total amount of")
        .replace(/\s+/g, " ")
        .trim();
}

function extractNumbers(text) {
    return text.match(/\$?\d+(?:\.\d+)?/g) || [];
}

function extractUnits(text) {
    const unitGroups = [
        ["ticket", "tickets"],
        ["dollar", "dollars"],
        ["student", "students"],
        ["box", "boxes"],
        ["mile", "miles"],
        ["hour", "hours"],
        ["minute", "minutes"],
        ["item", "items"],
        ["book", "books"],
        ["apple", "apples"],
        ["bag", "bags"],
        ["pencil", "pencils"],
        ["cookie", "cookies"],
        ["question", "questions"]
    ];

    return unitGroups
        .filter((forms) => forms.some((form) => new RegExp(`\\b${form}\\b`, "i").test(text)))
        .map((forms) => forms[1] || forms[0]);
}

function detectClues(text) {
    const clueMap = [
        ["altogether", "add"],
        ["total", "add"],
        ["each", "multiply"],
        ["split", "divide"],
        ["left", "subtract"],
        ["difference", "subtract"],
        ["area", "area"],
        ["perimeter", "perimeter"],
        ["circumference", "circumference"],
        ["radius", "radius"],
        ["diameter", "diameter"]
    ];
    return clueMap
        .filter(([word]) => new RegExp(`\\b${word}\\b`, "i").test(text))
        .map(([, action]) => action);
}

function chooseStrategy(text) {
    const clues = detectClues(text);
    const cleaned = cleanMathText(text);
    if (clues.includes("area")) {
        return {
            cleaned,
            notes: [
                "This is a geometry area problem.",
                "First decide which shape you have.",
                "Then match the shape to the right area formula."
            ],
            steps: [
                "Step 1: Identify the shape and its measurements.",
                "Step 2: Choose the matching area formula.",
                "Step 3: Solve and include square units if needed."
            ]
        };
    }

    if (clues.includes("perimeter") || clues.includes("circumference")) {
        return {
            cleaned,
            notes: [
                "This is asking for distance around a shape.",
                "Use perimeter for polygons and circumference for circles.",
                "Watch for whether the problem gives radius or diameter."
            ],
            steps: [
                "Step 1: Identify the shape.",
                "Step 2: Choose the correct perimeter or circumference formula.",
                "Step 3: Solve and include the correct linear unit."
            ]
        };
    }

    if (clues.includes("multiply") && clues.includes("add")) {
        return {
            cleaned,
            notes: [
                "This problem has more than one step.",
                "You probably need multiplication and then addition.",
                "Watch for what happens first."
            ],
            steps: [
                "Step 1: Find one part of the problem first.",
                "Step 2: Combine the results if the problem asks for a total.",
                "Step 3: Check that your final answer matches the units."
            ]
        };
    }

    if (clues.includes("multiply")) {
        return {
            cleaned,
            notes: [
                "The word 'each' is a strong multiplication clue.",
                "Look for equal groups or equal price.",
                "Make sure you know what one group represents."
            ],
            steps: [
                "Step 1: Identify the number of groups.",
                "Step 2: Identify the amount in each group.",
                "Step 3: Multiply to get the total."
            ]
        };
    }

    if (clues.includes("add")) {
        return {
            cleaned,
            notes: [
                "This looks like a combine or total problem.",
                "You are putting amounts together.",
                "Check that the numbers represent the same kind of thing."
            ],
            steps: [
                "Step 1: List the amounts you need to combine.",
                "Step 2: Add them carefully.",
                "Step 3: Write the answer with the correct unit."
            ]
        };
    }

    return {
        cleaned,
        notes: [
            "Start by deciding what the question is asking for.",
            "Then sort the numbers into useful groups.",
            "Look for clue words before choosing an operation."
        ],
        steps: [
            "Step 1: Circle the question.",
            "Step 2: Underline the important numbers.",
            "Step 3: Pick the operation that matches the clue words."
        ]
    };
}

function buildQuickCheck(text) {
    const numbers = extractNumbers(text);
    const clues = detectClues(text);
    return {
        question: numbers.length
            ? `Quick check: what do the numbers ${numbers.join(" and ")} represent in the problem?`
            : "Quick check: what is the problem asking you to find?",
        hint: clues.length
            ? `Hint: words in the problem suggest ${clues.join(" and ")}.`
            : "Hint: look for words like total, each, left, or difference."
    };
}

function findAnswer(text) {
    const numbers = extractNumbers(text).map((value) => Number(value.replace("$", "")));
    const units = extractUnits(text);
    const clues = detectClues(text);
    const geometry = solveGeometry(text, numbers);

    if (geometry) {
        return {
            answer: geometry.answer,
            steps: geometry.steps,
            notes: geometry.notes,
            score: 90
        };
    }

    if (numbers.length < 2) {
        return {
            answer: "I need at least two numbers to try solving this one.",
            steps: [
                "Try adding more of the problem text.",
                "Make sure the numbers are included.",
                "Then run Answer Finder again."
            ],
            notes: [
                "No full arithmetic setup was found yet."
            ],
            score: 68
        };
    }

    let value = null;
    let method = "unsure";

    if (clues.includes("multiply") && clues.includes("add") && numbers.length >= 3) {
        value = (numbers[0] + numbers[1]) * numbers[2];
        method = "add then multiply";
    } else if (clues.includes("multiply")) {
        value = numbers[0] * numbers[1];
        method = "multiply";
    } else if (clues.includes("add")) {
        value = numbers.reduce((sum, number) => sum + number, 0);
        method = "add";
    } else if (clues.includes("subtract")) {
        value = numbers[0] - numbers[1];
        method = "subtract";
    } else if (clues.includes("divide")) {
        value = numbers[1] ? numbers[0] / numbers[1] : null;
        method = "divide";
    }

    if (value === null || Number.isNaN(value)) {
        return {
            answer: "I could not solve this one automatically, but the strategy coach can still help you set it up.",
            steps: [
                "Use Key Numbers first.",
                "Then use Strategy Coach to choose the operation.",
                "After that, solve it step by step."
            ],
            notes: [
                "This problem may need more than one custom step."
            ],
            score: 70
        };
    }

    const unitText = detectAnswerUnit(text, units);
    const formatted = Number.isInteger(value) ? value : Number(value.toFixed(2));
    const answerLabel = unitText === "dollars" ? `Suggested answer: $${formatted}` : `Suggested answer: ${formatted} ${unitText}`;

    return {
        answer: answerLabel,
        steps: [
            `I used ${method} based on the clue words in the problem.`,
            `Numbers used: ${numbers.join(", ")}.`,
            "Check whether the final unit matches what the question asked for."
        ],
        notes: [
            clues.length ? `Operation clues found: ${clues.join(", ")}.` : "No strong clue words were found.",
            units.length ? `Unit detected: ${unitText}.` : "No clear unit was detected."
        ],
        score: 88
    };
}

function detectAnswerUnit(text, units) {
    const lowered = text.toLowerCase();
    const questionPart = lowered.split("?").find((part) => /\bhow\b/.test(part)) || lowered;

    if (/\bhow much money\b/.test(questionPart) || /\bdollars?\b/.test(questionPart) || /\$\d/.test(text)) {
        return "dollars";
    }

    const answerMatch = questionPart.match(/\bhow (?:many|much)\s+([a-z]+)/i);
    if (answerMatch) {
        const rawUnit = answerMatch[1].toLowerCase();
        if (rawUnit === "money") return "dollars";
        if (rawUnit.endsWith("s")) return rawUnit;
        if (rawUnit.endsWith("y")) return `${rawUnit.slice(0, -1)}ies`;
        if (rawUnit.endsWith("x") || rawUnit.endsWith("ch") || rawUnit.endsWith("sh")) return `${rawUnit}es`;
        return `${rawUnit}s`;
    }

    return units[0] || "units";
}

function solveGeometry(text, numbers) {
    const lowered = text.toLowerCase();
    const unit = detectGeometryUnit(lowered);

    if (/\brectangle\b/.test(lowered) && /\barea\b/.test(lowered) && numbers.length >= 2) {
        const value = numbers[0] * numbers[1];
        return {
            answer: `Suggested answer: ${formatNumber(value)} ${unit}²`,
            steps: [
                `Area of a rectangle = length × width.`,
                `So I used ${numbers[0]} × ${numbers[1]}.`,
                `That gives ${formatNumber(value)} ${unit}².`
            ],
            notes: [
                "Shape detected: rectangle.",
                "Formula used: area = length × width."
            ]
        };
    }

    if (/\bsquare\b/.test(lowered) && /\barea\b/.test(lowered) && numbers.length >= 1) {
        const value = numbers[0] * numbers[0];
        return {
            answer: `Suggested answer: ${formatNumber(value)} ${unit}²`,
            steps: [
                `Area of a square = side × side.`,
                `So I used ${numbers[0]} × ${numbers[0]}.`,
                `That gives ${formatNumber(value)} ${unit}².`
            ],
            notes: [
                "Shape detected: square.",
                "Formula used: area = side²."
            ]
        };
    }

    if (/\btriangle\b/.test(lowered) && /\barea\b/.test(lowered) && numbers.length >= 2) {
        const value = 0.5 * numbers[0] * numbers[1];
        return {
            answer: `Suggested answer: ${formatNumber(value)} ${unit}²`,
            steps: [
                `Area of a triangle = 1/2 × base × height.`,
                `So I used 1/2 × ${numbers[0]} × ${numbers[1]}.`,
                `That gives ${formatNumber(value)} ${unit}².`
            ],
            notes: [
                "Shape detected: triangle.",
                "Formula used: area = 1/2bh."
            ]
        };
    }

    if (/\bcircle\b/.test(lowered) && /\barea\b/.test(lowered) && numbers.length >= 1) {
        const radius = /\bdiameter\b/.test(lowered) ? numbers[0] / 2 : numbers[0];
        const value = Math.PI * radius * radius;
        return {
            answer: `Suggested answer: ${formatNumber(value)} ${unit}²`,
            steps: [
                `Area of a circle = πr².`,
                `I used radius = ${formatNumber(radius)}.`,
                `That gives about ${formatNumber(value)} ${unit}².`
            ],
            notes: [
                "Shape detected: circle.",
                /\bdiameter\b/.test(lowered) ? "The problem gave a diameter, so I divided by 2 to get the radius." : "The problem appears to give the radius directly."
            ]
        };
    }

    if (/\bcircle\b/.test(lowered) && /\bcircumference\b/.test(lowered) && numbers.length >= 1) {
        const value = /\bdiameter\b/.test(lowered) ? Math.PI * numbers[0] : 2 * Math.PI * numbers[0];
        return {
            answer: `Suggested answer: ${formatNumber(value)} ${unit}`,
            steps: [
                /\bdiameter\b/.test(lowered) ? `Circumference = πd, so I used π × ${numbers[0]}.` : `Circumference = 2πr, so I used 2 × π × ${numbers[0]}.`,
                `That gives about ${formatNumber(value)} ${unit}.`,
                "Use the same linear unit as the measurements in the problem."
            ],
            notes: [
                "Shape detected: circle.",
                "This is a distance-around-the-shape question."
            ]
        };
    }

    if ((/\brectangle\b/.test(lowered) || /\bsquare\b/.test(lowered)) && /\bperimeter\b/.test(lowered) && numbers.length >= 2) {
        const value = /\bsquare\b/.test(lowered) ? 4 * numbers[0] : 2 * (numbers[0] + numbers[1]);
        return {
            answer: `Suggested answer: ${formatNumber(value)} ${unit}`,
            steps: [
                /\bsquare\b/.test(lowered) ? `Perimeter of a square = 4 × side.` : `Perimeter of a rectangle = 2(length + width).`,
                `That gives ${formatNumber(value)} ${unit}.`,
                "Perimeter uses linear units, not square units."
            ],
            notes: [
                /\bsquare\b/.test(lowered) ? "Shape detected: square." : "Shape detected: rectangle.",
                "This is a distance-around-the-shape question."
            ]
        };
    }

    return null;
}

function detectGeometryUnit(text) {
    const geometryUnits = ["cm", "m", "ft", "in", "yd", "meters", "centimeters", "inches", "feet"];
    const match = geometryUnits.find((unit) => new RegExp(`\\b${unit}\\b`, "i").test(text));
    if (!match) return "units";
    if (match === "meters") return "m";
    if (match === "centimeters") return "cm";
    if (match === "inches") return "in";
    if (match === "feet") return "ft";
    return match;
}

function formatNumber(value) {
    return Number.isInteger(value) ? value : Number(value.toFixed(2));
}

function renderList(element, items) {
    element.innerHTML = "";
    items.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        element.appendChild(li);
    });
}

function clearMathWorkspace() {
    mathSource.value = "";
    resetMathOutputs();
}

function resetMathOutputs() {
    mathCleanedText.textContent = "Your simplified problem will appear here.";
    mathAnswerText.textContent = "Your answer will appear here when the problem is simple enough to solve automatically.";
    renderList(mathStatsList, ["The numbers and clues will appear here."]);
    renderList(mathLogList, ["Use one of the math tools to get started."]);
}

function logMathProgress(exerciseName, score) {
    try {
        const raw = localStorage.getItem(MATH_DASHBOARD_KEY);
        const store = raw ? JSON.parse(raw) : createMathDashboardStore();
        const today = new Date().toDateString();
        const detectedTopic = detectMathTopic(mathSource.value);
        const avgTimeSeconds = exerciseName === "Answer Finder" ? 42 : exerciseName === "Strategy Coach" ? 55 : 32;

        if (store.lastMathDate === today) {
        } else if (store.lastMathDate === new Date(Date.now() - 86400000).toDateString()) {
            store.mathStreak = (store.mathStreak || 0) + 1;
        } else {
            store.mathStreak = 1;
        }
        store.lastMathDate = today;

        const session = {
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
            mathScore: score,
            problemsSolved: 1,
            correctAnswers: score >= 80 ? 1 : 0,
            avgTimeSeconds,
            problems: [
                {
                    topic: detectedTopic,
                    type: exerciseName,
                    score,
                    correct: score >= 80
                }
            ]
        };

        store.mathSessions = store.mathSessions || [];
        store.mathTopics = store.mathTopics || {};
        store.mathSessions.push(session);
        store.totalMathSessions = (store.totalMathSessions || 0) + 1;

        if (!store.mathTopics[detectedTopic]) {
            store.mathTopics[detectedTopic] = {
                type: exerciseName,
                scores: [],
                correct: 0,
                attempts: 0,
                color: pickTopicColor(detectedTopic)
            };
        }
        store.mathTopics[detectedTopic].scores.push(score);
        store.mathTopics[detectedTopic].attempts += 1;
        if (score >= 80) {
            store.mathTopics[detectedTopic].correct += 1;
        }

        localStorage.setItem(MATH_DASHBOARD_KEY, JSON.stringify(store));
    } catch (error) {
        console.error("Could not save math progress", error);
    }
}

function detectMathTopic(text) {
    const lowered = text.toLowerCase();
    if (/\b(triangle|rectangle|square|circle|perimeter|area|circumference|radius|diameter)\b/.test(lowered)) {
        return "Geometry";
    }
    if (/\b(fraction|fractions)\b|\/\d+\b/.test(lowered)) {
        return "Fractions";
    }
    if (/\b(percent|percentage|percentages)\b|%/.test(lowered)) {
        return "Percentages";
    }
    if (/\$\d|\b(dollar|dollars|money|ticket|tickets|fundraiser|cost|price)\b/.test(lowered)) {
        return "Word Problems";
    }
    if (/\b(decimal|decimals)\b|\.\d/.test(lowered)) {
        return "Decimals";
    }
    if (/\bx\b|\b(equation|equations|solve)\b/.test(lowered)) {
        return "Algebra";
    }
    return "General Math";
}

function pickTopicColor(topic) {
    const colors = {
        Geometry: "#60a5fa",
        Fractions: "#818cf8",
        Percentages: "#34d399",
        "Word Problems": "#fb923c",
        Decimals: "#e879f9",
        Algebra: "#38bdf8",
        "General Math": "#a3e635"
    };
    return colors[topic] || "#60a5fa";
}

function createMathDashboardStore() {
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
