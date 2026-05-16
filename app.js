const AppState = {
    currentView: "dashboard",
    logs: [],
    phaseProgress: {},
    selectedMonth: new Date().getMonth(),

    selectedYear: new Date().getFullYear(),
    initialized: false

};

document.addEventListener("DOMContentLoaded", async () => {
    console.log("🚀 Final Year Dashboard Started");

    try {
        await initializeApp();
    } catch (error) {
        console.error("App failed to initialize:", error);
    }
});

async function initializeApp() {

    await loadAppData();



    setupNavigation();
    setupHamburgerMenu();
    setupSaveButton();
    setupMoodButtons();
    setupHeatmapNavigation();
    renderAll();

    AppState.initialized = true;

    console.log("✅ Dashboard initialized");
}

function setupSaveButton() {

    const saveBtn = document.getElementById("btn-save");

    if (!saveBtn) {
        console.error("❌ Save button not found");
        return;
    }

    saveBtn.addEventListener("click", async () => {

        const selectedMood =
            document.querySelector(".mood-btn.selected");

        const selectedPhase =
            document.querySelector(".phase-pick-btn.selected");

        const logData = {

            hours:
                document.getElementById("input-hours").value,

            mood:
                selectedMood
                    ? selectedMood.dataset.label
                    : "",

            topics:
                document.getElementById("input-topics").value,

            win:
                document.getElementById("input-win").value,

            blocker:
                document.getElementById("input-blocker").value,

            phase:
                selectedPhase
                    ? parseInt(selectedPhase.dataset.phaseId)
                    : 1
        };

        const validation = validateLogData(logData);

        if (!validation.valid) {

            showSaveStatus(validation.message, true);

            return;
        }

        const today =
            new Date().toISOString().split("T")[0];

        const newLog = {
            id: Date.now().toString(),
            date: today,
            createdAt: new Date().toISOString(),
            ...logData
        };

        AppState.logs.push(newLog);

        await API.saveLog(newLog);
        const smartProgress = calculateSmartProgress(
            logData.topics,
            parseFloat(logData.hours) || 0
        );

        const currentProgress =
            AppState.phaseProgress[logData.phase] || 0;

        AppState.phaseProgress[logData.phase] =
            Math.min(currentProgress + smartProgress, 100);

        localStorage.setItem(
            "phaseProgress",
            JSON.stringify(AppState.phaseProgress)
        );

        console.log(
            `🚀 Smart progress added: +${smartProgress}%`
        );

        renderAll();

        showSaveStatus("✅ Daily log saved successfully");

        console.log("✅ Daily log saved");
    });
}


function showSaveStatus(message, isError = false) {

    const status =
        document.getElementById("save-status");

    if (!status) return;

    status.textContent = message;

    status.classList.remove("hidden");

    status.style.color =
        isError ? "#ff6b6b" : "#00f5a0";

    setTimeout(() => {
        status.classList.add("hidden");
    }, 3000);
}


//     setupSaveButton();
function setupMoodButtons() {

    const moodButtons =
        document.querySelectorAll(".mood-btn");

    moodButtons.forEach(button => {

        button.addEventListener("click", () => {

            moodButtons.forEach(btn => {
                btn.classList.remove("selected");
            });

            button.classList.add("selected");

            console.log(
                "😊 Mood selected:",
                button.dataset.label
            );
        });
    });
}
 function setupHamburgerMenu() {

    const hamburger =
        document.getElementById("hamburger");

    const nav =
        document.getElementById("main-nav");

    if (!hamburger || !nav) return;

    hamburger.addEventListener("click", () => {

        hamburger.classList.toggle("open");

        nav.classList.toggle("open");
    });
}
//     setupMoodButtons();

//     renderAll();

//     AppState.initialized = true;

//     console.log("✅ Dashboard initialized");
// }

// function loadLocalData() {
//     try {
//         const saved = localStorage.getItem("finalYearTracker");

//         if (saved) {
//             const parsed = JSON.parse(saved);

//             AppState.logs = parsed.logs || {};
//             AppState.phaseProgress = parsed.phaseProgress || {};
//         }

//         console.log("📦 Local data loaded");

//     } catch (error) {
//         console.error("Failed to load local data:", error);
//     }
// }

async function loadAppData() {

    try {

        AppState.logs = await API.loadLogs();
        if (!Array.isArray(AppState.logs)) {
            AppState.logs = [];
        }
        AppState.logs = AppState.logs.map(log => {

            if (!log.date && log.createdAt) {

                const d = new Date(log.createdAt);

                log.date =
                    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")
                    }-${String(d.getDate()).padStart(2, "0")
                    }`;
            }

            return log;
        });
        const savedPhases =
            localStorage.getItem("phaseProgress");

        if (savedPhases) {
            AppState.phaseProgress =
                JSON.parse(savedPhases);
        }

        console.log("☁️ Logs loaded from API layer");

    } catch (error) {

        console.error("Failed to load app data:", error);
    }
}

function saveLocalData() {
    try {
        localStorage.setItem(
            "finalYearTracker",
            JSON.stringify({
                logs: AppState.logs,
                phaseProgress: AppState.phaseProgress
            })
        );

        console.log("💾 Local data saved");

    } catch (error) {
        console.error("Failed to save local data:", error);
    }
}

function setupNavigation() {
    const navButtons = document.querySelectorAll(".nav-btn");

    navButtons.forEach(button => {
        button.addEventListener("click", () => {
            const view = button.dataset.view;

            AppState.currentView = view;

            renderCurrentView();

            updateActiveNav(button);
        });
    });
}

function updateActiveNav(activeButton) {
    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    activeButton.classList.add("active");
}

function renderCurrentView() {
    console.log("📺 Rendering:", AppState.currentView);

    // Hide all views
    document.querySelectorAll(".view").forEach(view => {
        view.classList.remove("active");
    });

    // Show selected view
    const activeView = document.getElementById(
        `view-${AppState.currentView}`
    );

    if (activeView) {
        activeView.classList.add("active");
    } else {
        console.error("View not found:", AppState.currentView);
    }
    if (AppState.currentView === "log") {

        UI.setLogDate();

        UI.renderPhasePicker(
            AppState.currentPhase || 1
        );
    }
}
function renderAll() {

    renderCurrentView();

    renderDashboardData();

    renderHistoryData();

    renderPhaseData();

    calculateWeeklyAnalytics();

    renderHeatmap();

    calculateWeeklyAnalytics();
    generateAIInsights();
    detectBurnoutRisk();

    calculateProductivityScore();
    console.log("🎨 UI fully rendered");
}

function renderDashboardData() {

    const logs = AppState.logs || [];

    const uniqueDays = new Set(
        logs.map(log => log.date)
    ).size;

    const streak = uniqueDays;

    const totalDays = uniqueDays;

    const totalHours = logs.reduce((sum, log) => {
        return sum + (parseFloat(log.hours) || 0);
    }, 0);

    const avgMood = "—";

    UI.renderStats(
        streak,
        totalDays,
        totalHours,
        avgMood
    );

    // Week grid placeholder for now
    // UI.renderWeekGrid([]);

    // Overall phase progress
    const overallProgress = calculateOverallProgress();

    UI.renderOverallProgress(overallProgress);

    // Compact phase rows
    UI.renderDashboardPhases(AppState.phaseProgress);
}

function renderHistoryData() {

    if (typeof UI.renderHistory === "function") {
        UI.renderHistory(AppState.logs);
    }
}
function renderPhaseData() {

    if (typeof UI.renderPhaseCards === "function") {

        UI.renderPhaseCards(
            AppState.phaseProgress || {},

            (phaseId, newPct) => {

                AppState.phaseProgress[phaseId] = newPct;
                console.log(AppState.phaseProgress);
                // saveLocalData();
                localStorage.setItem(
                    "phaseProgress",
                    JSON.stringify(AppState.phaseProgress)
                );

                renderAll();

                console.log(`📈 Phase ${phaseId} updated to ${newPct}%`);
            }
        );
    }
}
function calculateOverallProgress() {

    const values = Object.values(AppState.phaseProgress);

    if (values.length === 0) return 0;

    const total = values.reduce((sum, value) => sum + value, 0);

    return Math.round(total / values.length);
}


function validateLogData(logData) {

    if (!logData) {
        return {
            valid: false,
            message: "No log data provided"
        };
    }

    const hours = parseFloat(logData.hours);

    if (isNaN(hours) || hours < 0 || hours > 24) {
        return {
            valid: false,
            message: "Hours must be between 0 and 24"
        };
    }

    if (!logData.mood || logData.mood.trim() === "") {
        return {
            valid: false,
            message: "Please select a mood"
        };
    }

    return {
        valid: true
    };
}

function calculateSmartProgress(topics, hours) {

    const text = topics.toLowerCase();

    let progress = 0.5;

    // Major implementation / real work
    const advancedKeywords = [
        "built",
        "implemented",
        "created",
        "deployed",
        "project",
        "authentication",
        "api",
        "docker",
        "aws",
        "database",
        "backend",
        "frontend",
        "cloud"
    ];

    // Practice / active learning
    const practiceKeywords = [
        "practice",
        "notes",
        "exercise",
        "revision",
        "studied",
        "learned",
        "trying",
        "tried",
        "experimented",
        "testing"
    ];

    // Passive learning
    const tutorialKeywords = [
        "watched",
        "tutorial",
        "video",
        "course"
    ];

    if (advancedKeywords.some(word => text.includes(word))) {
        progress = 3;
    }
    else if (practiceKeywords.some(word => text.includes(word))) {
        progress = 1;
    }
    else if (tutorialKeywords.some(word => text.includes(word))) {
        progress = 0.5;
    }

    // Bonus for long focused sessions
    if (hours >= 5) {
        progress += 1;
    }
    else if (hours >= 3) {
        progress += 0.5;
    }

    return progress;
}

function calculateWeeklyAnalytics() {

    const logs = AppState.logs || [];

    const now = new Date();

    const weekAgo = new Date();

    weekAgo.setDate(now.getDate() - 7);

    // Logs from last 7 days
    const weeklyLogs = logs.filter(log => {
        return new Date(log.createdAt) >= weekAgo;
    });

    // Total hours
    const totalHours = weeklyLogs.reduce((sum, log) => {
        return sum + (parseFloat(log.hours) || 0);
    }, 0);

    // Mood mapping
    const moodMap = {
        "🔥 Unstoppable": 5,
        "💪 Solid": 4,
        "😐 Okay": 3,
        "😴 Tired": 2,
        "🌧️ Struggling": 1
    };

    let moodTotal = 0;

    weeklyLogs.forEach(log => {
        moodTotal += moodMap[log.mood] || 0;
    });

    const avgMood =
        weeklyLogs.length > 0
            ? (moodTotal / weeklyLogs.length).toFixed(1)
            : "-";

    // Top phase
    const phaseCount = {};

    weeklyLogs.forEach(log => {

        phaseCount[log.phase] =
            (phaseCount[log.phase] || 0) + 1;
    });

    let topPhase = "-";
    let maxCount = 0;

    Object.entries(phaseCount).forEach(([phase, count]) => {

        if (count > maxCount) {
            maxCount = count;
            topPhase = `P${phase}`;
        }
    });

    // Update dashboard
    document.getElementById("weekly-hours").textContent =
        totalHours.toFixed(1);

    document.getElementById("weekly-logs").textContent =
        weeklyLogs.length;

    document.getElementById("top-phase").textContent =
        topPhase;

    document.getElementById("avg-mood").textContent =
        avgMood;
}
function renderHeatmap() {
    const month = AppState.selectedMonth;

    const year = AppState.selectedYear;
    function setupHeatmapNavigation() {
        console.log("🔥 Heatmap navigation initialized");
        const prevBtn =
            document.getElementById("prev-month");

        const nextBtn =
            document.getElementById("next-month");

        if (!prevBtn || !nextBtn) return;

        prevBtn.addEventListener("click", () => {
            console.log("⬅ Previous month clicked");

            AppState.selectedMonth--;

            if (AppState.selectedMonth < 0) {

                AppState.selectedMonth = 11;

                AppState.selectedYear--;
            }

            renderHeatmap();
        });

        nextBtn.addEventListener("click", () => {
            console.log("➡ Next month clicked");
            AppState.selectedMonth++;

            if (AppState.selectedMonth > 11) {

                AppState.selectedMonth = 0;

                AppState.selectedYear++;
            }

            renderHeatmap();
        });
    }
    const monthLabel =
        document.getElementById("heatmap-month");

    monthLabel.textContent =
        new Date(year, month)
            .toLocaleString("default", {
                month: "long",
                year: "numeric"
            });
    const grid =
        document.getElementById("heatmap-grid");

    if (!grid) return;

    grid.innerHTML = "";

    const logs = AppState.logs || [];



    for (let i = 0; i < 30; i++) {

        const day = new Date(
            year,
            month,
            i + 1
        );

        const dayKey =
            `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")
            }-${String(day.getDate()).padStart(2, "0")
            }`;

        const dayLogs = logs.filter(log => {

            const d = new Date(log.date);

            const logDate =
                `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")
                }-${String(d.getDate()).padStart(2, "0")
                }`;
            return logDate === dayKey;
        });

        const totalHours = dayLogs.reduce(
            (sum, log) =>
                sum + (parseFloat(log.hours) || 0),
            0
        );

        let level = "level-0";

        if (totalHours >= 1 && totalHours < 3) {
            level = "level-1";
        }
        else if (totalHours >= 3 && totalHours < 5) {
            level = "level-2";
        }
        else if (totalHours >= 5) {
            level = "level-3";
        }

        const cell =
            document.createElement("div");
        const dayNumber = day.getDate();

        cell.textContent = dayNumber;

        cell.className =
            `heatmap-day ${level}`;

        cell.title =
            `${dayKey} • ${totalHours.toFixed(1)}h`;

        grid.appendChild(cell);
    }
}
function setupHeatmapNavigation() {

    console.log("🔥 Heatmap navigation initialized");

    const prevBtn =
        document.getElementById("prev-month");

    const nextBtn =
        document.getElementById("next-month");

    if (!prevBtn || !nextBtn) return;

    prevBtn.addEventListener("click", () => {

        console.log("⬅ Previous month clicked");

        AppState.selectedMonth--;

        if (AppState.selectedMonth < 0) {

            AppState.selectedMonth = 11;

            AppState.selectedYear--;
        }

        renderHeatmap();
    });

    nextBtn.addEventListener("click", () => {

        console.log("➡ Next month clicked");

        AppState.selectedMonth++;

        if (AppState.selectedMonth > 11) {

            AppState.selectedMonth = 0;

            AppState.selectedYear++;
        }

        renderHeatmap();
    });
}


function generateAIInsights() {

    const container =
        document.getElementById("ai-insights");

    if (!container) return;

    const logs = AppState.logs || [];

    const insights = [];

    // Total hours
    const totalHours = logs.reduce((sum, log) => {
        return sum + (parseFloat(log.hours) || 0);
    }, 0);

    if (totalHours >= 40) {

        insights.push(
            "🔥 Massive effort this month. Your consistency is strong."
        );
    }
    else if (totalHours >= 20) {

        insights.push(
            "💪 Solid learning momentum. You're building discipline."
        );
    }
    else {

        insights.push(
            "⚡ Try increasing consistency slightly for faster progress."
        );
    }

    // Detect backend focus
    const combinedTopics =
        logs.map(log => log.topics || "")
            .join(" ")
            .toLowerCase();

    if (
        combinedTopics.includes("api") ||
        combinedTopics.includes("backend") ||
        combinedTopics.includes("express")
    ) {

        insights.push(
            "🛠 Backend and API development dominated your recent work."
        );
    }

    // Detect cloud/devops
    if (
        combinedTopics.includes("docker") ||
        combinedTopics.includes("cloud") ||
        combinedTopics.includes("aws")
    ) {

        insights.push(
            "☁️ You're steadily moving toward DevOps and cloud engineering."
        );
    }

    // Low mood detection
    const lowMoodCount = logs.filter(log =>
        log.mood === "😴 Tired" ||
        log.mood === "🌧️ Struggling"
    ).length;

    if (lowMoodCount >= 3) {

        insights.push(
            "🧠 Energy dipped multiple times recently. Recovery matters too."
        );
    }

    // Render insights
    container.innerHTML = insights.map(text => `
        <div class="ai-line">${text}</div>
    `).join("");
}
function calculateProductivityScore() {

    const logs = AppState.logs || [];

    let score = 0;

    // Consistency
    const uniqueDays = new Set(
        logs.map(log => log.date)
    ).size;

    score += Math.min(uniqueDays * 3, 30);

    // Total hours
    const totalHours = logs.reduce((sum, log) => {
        return sum + (parseFloat(log.hours) || 0);
    }, 0);

    score += Math.min(totalHours, 30);

    // Good moods
    const goodMoodCount = logs.filter(log =>
        log.mood === "🔥 Unstoppable" ||
        log.mood === "💪 Solid"
    ).length;

    score += Math.min(goodMoodCount * 2, 20);

    // Real implementation work
    const topicsText =
        logs.map(log => log.topics || "")
            .join(" ")
            .toLowerCase();

    if (
        topicsText.includes("built") ||
        topicsText.includes("project") ||
        topicsText.includes("api") ||
        topicsText.includes("backend")
    ) {

        score += 20;
    }

    // Cap
    score = Math.min(score, 100);

    document.getElementById(
        "productivity-score"
    ).textContent = score;
}

function detectBurnoutRisk() {

    const container =
        document.getElementById("burnout-status");

    if (!container) return;

    const logs = AppState.logs || [];

    let lowMoodDays = 0;

    let highHourDays = 0;

    logs.forEach(log => {

        const hours =
            parseFloat(log.hours) || 0;

        if (
            log.mood === "😴 Tired" ||
            log.mood === "🌧️ Struggling"
        ) {

            lowMoodDays++;
        }

        if (hours >= 5) {
            highHourDays++;
        }
    });

    // Severe burnout risk
    if (
        lowMoodDays >= 4 &&
        highHourDays >= 4
    ) {

        container.innerHTML = `
            <div class="burnout danger">
                ⚠️ High burnout risk detected.
                Your workload and low energy trend suggest recovery is needed.
            </div>
        `;
    }

    // Mild warning
    else if (
        lowMoodDays >= 2
    ) {

        container.innerHTML = `
            <div class="burnout warning">
                🟠 Energy dips detected recently.
                Consider balancing intense work with recovery.
            </div>
        `;
    }

    // Healthy
    else {

        container.innerHTML = `
            <div class="burnout safe">
                ✅ Energy levels look healthy and sustainable.
            </div>
        `;
    }
}