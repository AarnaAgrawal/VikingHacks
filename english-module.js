const DASHBOARD_KEY = "starscholars_progress_v2";

const wordMap = {
    abbreviate: "shorten",
    accelerate: "speed up",
    accomplish: "do",
    acquire: "get",
    adequate: "enough",
    administer: "manage",
    advantageous: "helpful",
    alleviate: "ease",
    apparent: "clear",
    approximately: "about",
    ascertain: "find out",
    assistance: "help",
    attempt: "try",
    cease: "stop",
    clarify: "explain",
    commence: "start",
    complex: "hard",
    comprehend: "understand",
    concerning: "about",
    consequently: "so",
    construct: "build",
    contemplate: "think about",
    demonstrate: "show",
    determine: "find",
    discontinue: "stop",
    eliminate: "remove",
    encounter: "meet",
    endeavor: "try",
    equivalent: "equal",
    establish: "set up",
    evaluate: "check",
    facilitate: "help",
    formulate: "create",
    fundamental: "basic",
    however: "but",
    implement: "use",
    indicate: "show",
    initiate: "start",
    maintain: "keep",
    modification: "change",
    necessitate: "need",
    numerous: "many",
    obtain: "get",
    occur: "happen",
    opportunity: "chance",
    participate: "join",
    perceive: "see",
    possess: "have",
    primarily: "mainly",
    prior: "before",
    provide: "give",
    purchase: "buy",
    require: "need",
    significant: "important",
    subsequent: "next",
    sufficient: "enough",
    terminate: "end",
    therefore: "so",
    transmit: "send",
    utilize: "use",
    verify: "check"
};

const phraseRules = [
    [/due to the fact that/gi, "because"],
    [/in order to/gi, "to"],
    [/at this point in time/gi, "now"],
    [/it is important to note that/gi, ""],
    [/it should be noted that/gi, ""],
    [/for the purpose of/gi, "for"],
    [/plays an important role in/gi, "helps with"],
    [/is able to/gi, "can"],
    [/can be used to/gi, "helps"],
    [/leads to/gi, "causes"],
    [/results in/gi, "causes"],
    [/is released into the air/gi, "goes into the air"],
    [/is difficult to follow/gi, "is hard to follow"],
    [/during this process/gi, "while this happens"],
    [/in sequence/gi, "step by step"]
];

const stopWords = new Set([
    "a", "an", "and", "are", "as", "at", "be", "been", "being", "but", "by", "for",
    "from", "had", "has", "have", "he", "her", "his", "i", "if", "in", "into", "is",
    "it", "its", "me", "more", "most", "my", "of", "on", "or", "our", "she", "so",
    "that", "the", "their", "them", "there", "they", "this", "to", "too", "us", "was",
    "we", "were", "what", "when", "where", "which", "who", "why", "with", "you", "your"
]);

const readingExample = "Photosynthesis is the process plants use to make food. During this process, plants take in sunlight, water, and carbon dioxide. They then produce glucose, which gives the plant energy, and oxygen, which is released into the air. Because several steps happen in sequence, students sometimes find the explanation difficult to follow at first.";
const writingExample = "The book was very interesting because it had a lot of important themes and it also showed many things about the character. I think the author did a good job because the story was meaningful and also the ending was surprising in a way that made me think.";

const sourceField = document.getElementById("english-source");
const outputField = document.getElementById("english-output");
const feedbackBox = document.getElementById("english-feedback");
const levelField = document.getElementById("simplify-level");
const mainIdeasList = document.getElementById("main-ideas-list");
const detailList = document.getElementById("detail-list");
const questionList = document.getElementById("question-list");
const comprehensionList = document.getElementById("comprehension-list");
const dictionaryList = document.getElementById("dictionary-list");
const coachList = document.getElementById("coach-list");
const summaryBox = document.getElementById("summary-box");
const studentReadingLevel = document.getElementById("student-reading-level");
const difficultyBox = document.getElementById("difficulty-box");
const supportTipBox = document.getElementById("support-tip-box");
const pauseButton = document.getElementById("pause-btn");

const writingSource = document.getElementById("writing-source");
const writingOutput = document.getElementById("writing-output");
const writingFeedback = document.getElementById("writing-feedback");
const writingFeedbackList = document.getElementById("writing-feedback-list");
const writingAdviceBox = document.getElementById("writing-advice-box");

document.getElementById("simplify-btn").addEventListener("click", runEnglishTools);
document.getElementById("example-btn").addEventListener("click", () => {
    sourceField.value = readingExample;
    runEnglishTools();
});
document.getElementById("clear-btn").addEventListener("click", clearReadingTools);
document.getElementById("copy-btn").addEventListener("click", copySimplifiedText);
document.getElementById("listen-btn").addEventListener("click", readSimplifiedText);
pauseButton.addEventListener("click", togglePauseAudio);

document.getElementById("coach-btn").addEventListener("click", runWritingCoach);
document.getElementById("writing-example-btn").addEventListener("click", () => {
    writingSource.value = writingExample;
    runWritingCoach();
});
document.getElementById("writing-clear-btn").addEventListener("click", clearWritingCoach);

function runEnglishTools() {
    const input = sourceField.value.trim();
    const level = levelField.value;

    if (!input) {
        setFeedback(feedbackBox, "Paste some text first so the tool can help you.", true);
        return;
    }

    const sentences = splitSentences(input);
    const simplifiedSentences = sentences.flatMap((sentence) => simplifySentence(sentence, level));
    const simplifiedText = simplifiedSentences.join(" ");
    const dictionaryItems = buildDictionary(input);
    const mainIdeas = buildMainIdeas(simplifiedSentences);
    const details = buildImportantDetails(simplifiedSentences);
    const questions = buildQuestions(mainIdeas, details, dictionaryItems);
    const comprehensionHelp = buildComprehensionHelp(mainIdeas, details);
    const sentenceCoach = buildSentenceCoach(sentences, simplifiedSentences);
    const difficulty = estimateDifficulty(input, studentReadingLevel.value);

    outputField.value = simplifiedText;
    renderList(mainIdeasList, mainIdeas);
    renderList(detailList, details);
    renderList(questionList, questions);
    renderList(comprehensionList, comprehensionHelp);
    renderList(
        dictionaryList,
        dictionaryItems.length
            ? dictionaryItems.map((item) => `${item.word}: ${item.meaning}`)
            : ["No especially difficult vocabulary stood out in this passage."]
    );
    renderList(coachList, sentenceCoach);
    summaryBox.textContent = buildSummary(mainIdeas);
    difficultyBox.textContent = buildLevelMessage(studentReadingLevel.value, difficulty);
    supportTipBox.textContent = buildSupportTip(difficulty, dictionaryItems.length);
    pushDashboardSession(buildDashboardSession(input, simplifiedText, dictionaryItems, difficulty));
    setFeedback(feedbackBox, "Your text is simplified and the dashboard has been updated.", false);
}

function simplifySentence(sentence, level) {
    let updated = sentence.replace(/\s+/g, " ").trim();

    phraseRules.forEach(([pattern, replacement]) => {
        updated = updated.replace(pattern, replacement);
    });

    updated = updated.replace(/\b[a-zA-Z']+\b/g, (word) => swapWord(word));
    updated = updated.replace(/\s+/g, " ").trim();

    let pieces = [updated];
    if (level !== "gentle") {
        pieces = splitAtNaturalBreaks(updated);
    }

    if (level === "very-simple") {
        pieces = pieces.flatMap((piece) => splitLongPiece(piece, 14));
        pieces = pieces.map((piece) => simplifyVerySimple(piece));
    } else if (level === "clearer") {
        pieces = pieces.flatMap((piece) => splitLongPiece(piece, 20));
    }

    return pieces.map(finalizeSentence).filter(Boolean);
}

function swapWord(word) {
    const replacement = wordMap[word.toLowerCase()];
    if (!replacement) {
        return word;
    }
    return isCapitalized(word)
        ? replacement.charAt(0).toUpperCase() + replacement.slice(1)
        : replacement;
}

function splitAtNaturalBreaks(sentence) {
    const marked = sentence
        .replace(/, however,/gi, ". However,")
        .replace(/, therefore,/gi, ". Therefore,")
        .replace(/, so /gi, ". So ")
        .replace(/; /g, ". ")
        .replace(/: /g, ". ");

    return marked
        .split(/(?<=[.!?])\s+/)
        .map((piece) => piece.trim())
        .filter(Boolean);
}

function splitLongPiece(sentence, limit) {
    const words = sentence.split(/\s+/);
    if (words.length <= limit) {
        return [sentence];
    }

    const midpoint = Math.floor(words.length / 2);
    let splitIndex = midpoint;
    for (let i = midpoint; i < words.length; i += 1) {
        if (/,$/.test(words[i])) {
            splitIndex = i;
            break;
        }
    }

    const first = words.slice(0, splitIndex + 1).join(" ").replace(/,$/, "");
    const second = words.slice(splitIndex + 1).join(" ");
    return [first, second].filter(Boolean);
}

function simplifyVerySimple(sentence) {
    return sentence
        .replace(/\bglucose\b/gi, "sugar")
        .replace(/\babsorb\b/gi, "take in")
        .replace(/\bseveral\b/gi, "many")
        .replace(/\badditional\b/gi, "more")
        .replace(/\bwhich\b/gi, "This")
        .replace(/\s+/g, " ")
        .trim();
}

function finalizeSentence(sentence) {
    const cleaned = sentence
        .replace(/\s+,/g, ",")
        .replace(/\s+/g, " ")
        .trim();

    if (!cleaned) {
        return "";
    }

    const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    return /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
}

function splitSentences(text) {
    return text
        .replace(/\s+/g, " ")
        .split(/(?<=[.!?])\s+/)
        .map((sentence) => sentence.trim())
        .filter(Boolean);
}

function buildDictionary(text) {
    const uniqueWords = Array.from(new Set((text.match(/\b[a-zA-Z']+\b/g) || []).map((word) => word.toLowerCase())));
    return uniqueWords
        .filter((word) => wordMap[word])
        .slice(0, 8)
        .map((word) => ({ word, meaning: wordMap[word] }));
}

function buildMainIdeas(sentences) {
    if (!sentences.length) {
        return ["Paste a passage to see the main ideas."];
    }

    return sentences.slice(0, 3).map((sentence, index) => (
        index === 0 ? `Main idea: ${stripEnding(sentence)}` : `Important idea: ${stripEnding(sentence)}`
    ));
}

function buildImportantDetails(sentences) {
    const details = sentences.slice(1, 4).map((sentence) => `Detail: ${stripEnding(sentence)}`);
    return details.length ? details : ["Add a longer passage to pull out more details."];
}

function buildQuestions(mainIdeas, details, dictionaryItems) {
    const questions = [];
    if (mainIdeas[0]) questions.push("What is the main point of this passage?");
    if (details[0]) questions.push("Which detail best explains the main idea?");
    if (dictionaryItems[0]) questions.push(`Which word means "${dictionaryItems[0].meaning}"?`);
    questions.push("How would you explain this passage in your own words?");
    return questions;
}

function buildComprehensionHelp(mainIdeas, details) {
    return [
        `Start with the big idea: ${stripLabel(mainIdeas[0] || "This passage explains one main point.")}`,
        `Look for support: ${stripLabel(details[0] || "Find one detail that supports the main idea.")}`,
        "If a sentence still feels confusing, read the simplified version first and then go back to the original.",
        "After reading, say the main idea out loud in one sentence."
    ];
}

function buildSentenceCoach(originalSentences, simplifiedSentences) {
    return originalSentences.slice(0, 3).map((sentence, index) => {
        const simplified = simplifiedSentences[index] || simplifySentence(sentence, "clearer")[0] || sentence;
        const focusWord = pickFocusWord(sentence);
        const action = detectSentenceAction(sentence);
        const prompt = index === 0
            ? "Start by figuring out the main topic."
            : index === 1
                ? "Now look for the detail that explains or supports it."
                : "Use this sentence to check how the ideas connect.";
        return `Sentence ${index + 1}: Original: "${trimText(sentence)}" Simplified: "${trimText(simplified)}" Focus word: "${focusWord}". ${prompt} Ask yourself: "${action}"`;
    });
}

function pickFocusWord(sentence) {
    const words = (sentence.toLowerCase().match(/\b[a-zA-Z']+\b/g) || [])
        .filter((word) => !stopWords.has(word))
        .sort((a, b) => b.length - a.length);
    return words[0] || "main idea";
}

function detectSentenceAction(sentence) {
    const lowered = sentence.toLowerCase();
    if (/\b(cause|causes|because|results|leads)\b/.test(lowered)) {
        return "What is causing what in this sentence?";
    }
    if (/\b(first|next|then|finally|process|step)\b/.test(lowered)) {
        return "What step is happening here, and when does it happen?";
    }
    if (/\b(is|are|means|refers)\b/.test(lowered)) {
        return "What is this sentence explaining or defining?";
    }
    return "What is the one main thing this sentence is telling me?";
}

function estimateDifficulty(text, studentLevel) {
    const sentences = splitSentences(text);
    const words = text.match(/\b[a-zA-Z']+\b/g) || [];
    const averageSentenceLength = words.length / Math.max(sentences.length, 1);
    const advancedWordRatio = words.filter((word) => word.length >= 9).length / Math.max(words.length, 1);

    let score = 0;
    if (averageSentenceLength > 18) score += 2;
    else if (averageSentenceLength > 12) score += 1;
    if (advancedWordRatio > 0.2) score += 2;
    else if (advancedWordRatio > 0.1) score += 1;

    const levelOffsets = {
        "middle-school": 2,
        "early-high-school": 1,
        "high-school": 0,
        "advanced": -1
    };
    score += levelOffsets[studentLevel] ?? 0;

    if (score >= 4) {
        return { label: "Stretch", note: "This passage is probably above your current comfort level, so use the simplified version first." };
    }
    if (score >= 2) {
        return { label: "Manageable", note: "You can handle this, but some vocabulary or sentence structure may slow you down." };
    }
    return { label: "Good Fit", note: "This passage looks close to your reading level." };
}

function buildLevelMessage(studentLevel, difficulty) {
    const labels = {
        "middle-school": "Middle School",
        "early-high-school": "Early High School",
        "high-school": "High School",
        "advanced": "Advanced"
    };
    const currentLevel = labels[studentLevel] || "Early High School";
    return `Your level: ${currentLevel}. ${difficulty.label}: ${difficulty.note}`;
}

function buildSupportTip(difficulty, dictionaryCount) {
    if (difficulty.label === "Stretch") {
        return "Start with the simplified version, then read the original one sentence at a time. After each sentence, pause and say what it means in your own words.";
    }
    if (difficulty.label === "Manageable") {
        return dictionaryCount >= 4
            ? "Look at the vocabulary list first, then reread the passage and underline the sentence that best shows the main idea."
            : "Read the summary first, then go back and find one detail that supports the main idea.";
    }
    if (dictionaryCount >= 4) {
        return "You are close to this level. Learn the bold vocabulary first, then reread the passage to see how those words fit into the main idea.";
    }
    return "This text is a good fit for your level. Read it once for the big idea, then answer the comprehension questions without looking back.";
}

function buildSummary(mainIdeas) {
    const firstIdea = mainIdeas[0] ? stripLabel(mainIdeas[0]) : "This passage explains one main idea.";
    return firstIdea.endsWith(".") ? firstIdea : `${firstIdea}.`;
}

function runWritingCoach() {
    const input = writingSource.value.trim();
    if (!input) {
        setFeedback(writingFeedback, "Paste your writing first so the coach has something to work with.", true);
        return;
    }

    const revised = reviseWriting(input);
    const tips = buildWritingTips(input, revised);
    writingOutput.value = revised;
    renderList(writingFeedbackList, tips);
    writingAdviceBox.textContent = buildWritingAdvice(input, revised);
    setFeedback(writingFeedback, "Your paragraph has been revised and coached.", false);
}

function reviseWriting(text) {
    const sentences = splitSentences(text);
    return sentences.map((sentence) => {
        let updated = sentence
            .replace(/\bvery\b/gi, "")
            .replace(/\ba lot of\b/gi, "many")
            .replace(/\bthings\b/gi, "ideas")
            .replace(/\bgood job\b/gi, "strong job")
            .replace(/\bin a way\b/gi, "")
            .replace(/\bit also\b/gi, "it")
            .replace(/\bbecause\b/gi, "because")
            .replace(/\s+/g, " ")
            .trim();

        updated = finalizeSentence(updated);
        return updated
            .replace(/\bI think\b/gi, "I believe")
            .replace(/\binteresting\b/gi, "engaging")
            .replace(/\bimportant\b/gi, "meaningful");
    }).join(" ");
}

function buildWritingTips(original, revised) {
    const originalWords = countWords(original);
    const revisedWords = countWords(revised);
    const tips = [];

    if (originalWords !== revisedWords) {
        tips.push("Your revised version is tighter, which makes your ideas easier to follow.");
    }
    if ((original.match(/\bbecause\b/gi) || []).length > 1) {
        tips.push("Try not to lean on the same transition word too many times in one paragraph.");
    }
    if ((original.match(/\bvery\b/gi) || []).length > 0) {
        tips.push("Replace weak words like 'very' with a more specific description.");
    }
    tips.push("Start each sentence with a clear idea so the reader knows what matters right away.");
    tips.push("After drafting, read your paragraph out loud once to catch awkward wording.");
    return tips.slice(0, 4);
}

function buildWritingAdvice(original, revised) {
    const originalSentences = splitSentences(original).length;
    const revisedSentences = splitSentences(revised).length;
    const usedBecause = (original.match(/\bbecause\b/gi) || []).length;

    if (usedBecause >= 2) {
        return "Try varying how you explain ideas. Instead of using 'because' over and over, mix in phrases like 'this shows,' 'this matters because,' or 'this suggests.'";
    }
    if (originalSentences === 1 && countWords(original) > 24) {
        return "This paragraph would feel stronger if you split it into at least two sentences so each idea has more room.";
    }
    if (revisedSentences > originalSentences) {
        return "Your revised version works better because the ideas are broken into cleaner sentences. Keep doing that when a sentence starts to feel crowded.";
    }
    return "Your next step is to make each sentence more specific. Replace vague words with exact details so your point feels clearer and stronger.";
}

function pushDashboardSession(sessionData) {
    try {
        const raw = localStorage.getItem(DASHBOARD_KEY);
        const store = raw ? JSON.parse(raw) : createDashboardStore();
        const session = {
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
            readingScore: sessionData.readingScore,
            attentionScore: sessionData.attentionScore,
            onTask: sessionData.onTask,
            offTask: sessionData.offTask,
            transitional: sessionData.transitional,
            exercises: sessionData.exercises
        };

        store.sessions.push(session);
        store.totalSessions = (store.totalSessions || 0) + 1;
        store.exerciseHistory = store.exerciseHistory || {};

        session.exercises.forEach((exercise) => {
            if (!store.exerciseHistory[exercise.name]) {
                store.exerciseHistory[exercise.name] = {
                    type: exercise.type,
                    scores: [],
                    color: exercise.color || null
                };
            }
            store.exerciseHistory[exercise.name].scores.push(exercise.score);
        });

        localStorage.setItem(DASHBOARD_KEY, JSON.stringify(store));
    } catch (error) {
        console.error("Could not update dashboard session", error);
    }
}

function buildDashboardSession(input, simplifiedText, dictionaryItems, difficulty) {
    const originalWords = countWords(input);
    const simplifiedWords = countWords(simplifiedText);
    const wordSavings = Math.max(0, originalWords - simplifiedWords);
    const readingScore = clamp(70 + wordSavings - dictionaryItems.length, 45, 96);
    const attentionScore = clamp(
        difficulty.label === "Good Fit" ? 84 : difficulty.label === "Manageable" ? 74 : 66,
        45,
        96
    );
    const onTask = clamp(attentionScore, 35, 95);
    const offTask = clamp(Math.round((100 - onTask) * 0.6), 3, 45);
    const transitional = Math.max(0, 100 - onTask - offTask);

    return {
        readingScore,
        attentionScore,
        onTask,
        offTask,
        transitional,
        exercises: [
            { name: "Text Simplifier", type: "Reading Support", score: readingScore },
            { name: "Comprehension Guide", type: "Comprehension", score: clamp(readingScore - 4, 40, 96) },
            { name: "Vocabulary Help", type: "Vocabulary", score: clamp(90 - dictionaryItems.length * 4, 45, 95) }
        ]
    };
}

function readSimplifiedText() {
    const value = outputField.value.trim() || sourceField.value.trim();
    if (!value) {
        setFeedback(feedbackBox, "Add text first, then use Read Aloud.", true);
        return;
    }

    if (!("speechSynthesis" in window)) {
        setFeedback(feedbackBox, "Read Aloud is not available in this browser.", true);
        return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(value);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.onend = () => {
        pauseButton.textContent = "Pause Audio";
    };
    window.speechSynthesis.speak(utterance);
    pauseButton.textContent = "Pause Audio";
    setFeedback(feedbackBox, "Reading started.", false);
}

function togglePauseAudio() {
    if (!("speechSynthesis" in window)) {
        setFeedback(feedbackBox, "Audio controls are not available in this browser.", true);
        return;
    }

    if (!window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        setFeedback(feedbackBox, "Start Read Aloud first, then you can pause it.", true);
        return;
    }

    if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        pauseButton.textContent = "Pause Audio";
        setFeedback(feedbackBox, "Reading resumed.", false);
    } else {
        window.speechSynthesis.pause();
        pauseButton.textContent = "Resume Audio";
        setFeedback(feedbackBox, "Reading paused.", false);
    }
}

function copySimplifiedText() {
    const value = outputField.value.trim();
    if (!value) {
        setFeedback(feedbackBox, "Simplify text first, then copy it.", true);
        return;
    }

    navigator.clipboard.writeText(value)
        .then(() => setFeedback(feedbackBox, "Simplified text copied.", false))
        .catch(() => setFeedback(feedbackBox, "Copy did not work in this browser. You can still select it manually.", true));
}

function clearReadingTools() {
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }
    sourceField.value = "";
    outputField.value = "";
    levelField.value = "clearer";
    pauseButton.textContent = "Pause Audio";
    setFeedback(feedbackBox, "Add text above, then click Simplify Text.", false);
    renderList(mainIdeasList, ["Paste text and simplify it to see the key ideas here."]);
    renderList(detailList, ["Helpful details from the passage will show here."]);
    renderList(questionList, ["Your reading questions will appear here after you simplify the text."]);
    renderList(comprehensionList, ["Helpful answer guides will show here after you simplify the text."]);
    renderList(dictionaryList, ["Harder words will be listed here with simpler meanings."]);
    renderList(coachList, ["You will see sentence-by-sentence reading support here."]);
    summaryBox.textContent = "This space will show a short, student-friendly summary after you simplify your text.";
    difficultyBox.textContent = "Your reading level note will show here.";
    supportTipBox.textContent = "Helpful reading advice will show here after you simplify a passage.";
}

function clearWritingCoach() {
    writingSource.value = "";
    writingOutput.value = "";
    setFeedback(writingFeedback, "Add a paragraph and click Coach My Writing.", false);
    renderList(writingFeedbackList, ["Your writing tips will appear here after you use the coach."]);
    writingAdviceBox.textContent = "Writing advice will show here after you use the coach.";
}

function renderList(element, items) {
    element.innerHTML = "";
    items.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        element.appendChild(li);
    });
}

function setFeedback(element, text, isError) {
    element.textContent = text;
    element.className = isError ? "form-feedback is-error" : "form-feedback is-success";
}

function stripEnding(text) {
    return text.replace(/[.!?]+$/, "");
}

function stripLabel(text) {
    return text.replace(/^[A-Za-z ]+:\s*/, "").replace(/[.!?]+$/, "");
}

function trimText(text) {
    return text.length > 88 ? `${text.slice(0, 85)}...` : text;
}

function countWords(text) {
    return (text.match(/\b[a-zA-Z']+\b/g) || []).length;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function isCapitalized(word) {
    return word.charAt(0) === word.charAt(0).toUpperCase();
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
