/* ================================================
   api.js — DATA LAYER (Google Sheets + Local Storage)
   
   This file handles all reading and writing of data.
   
   TWO MODES:
   
   1. OFFLINE MODE (CONFIG.OFFLINE_MODE = true)
      → Data saves to browser localStorage
      → Good for testing, but data is tied to one browser
      → Set this while you're setting up Google Sheets
   
   2. ONLINE MODE (CONFIG.OFFLINE_MODE = false)
      → Data saves to your Google Sheet via Apps Script
      → Works on any device, permanent storage
      → Switch to this after you paste your Sheet URL in config.js
   
   HOW GOOGLE SHEETS API WORKS:
   - Your Google Apps Script creates a "Web App" endpoint
   - We send HTTP requests to that URL
   - GET request → fetch all logs
   - POST request → save a new log
   - The sheet stores each log as a row
================================================ */


/* ================================================
   LOCAL STORAGE KEYS
   These are the keys used to save data in the browser
================================================ */
const LS_KEYS = {
    LOGS: "fyt_logs_v1",    /* all daily log entries */
    PHASES: "fyt_phases_v1",  /* phase progress percentages */
};


/* ================================================
   API OBJECT
   All functions are inside this object for clean organisation
================================================ */
const API = {

    /* ------------------------------------------
       LOAD ALL LOGS
       Returns an object where keys are dates "YYYY-MM-DD"
       and values are log entry objects
    ------------------------------------------ */
    async loadLogs() {

        /* OFFLINE MODE — read from localStorage */
        if (CONFIG.OFFLINE_MODE || !CONFIG.SHEET_URL || CONFIG.SHEET_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE") {
            const raw = localStorage.getItem(LS_KEYS.LOGS);
            /* Parse the JSON, or return empty object if nothing saved yet */
            return raw ? JSON.parse(raw) : [];
        }

        /* ONLINE MODE — fetch from Google Sheets */
        try {
            const response = await fetch(CONFIG.SHEET_URL + "?action=getLogs", {
                method: "GET",
            });

            if (!response.ok) throw new Error("Network response was not ok");

            const data = await response.json();

            /* data.logs comes back as array of rows from the sheet */
            /* We convert it to an object keyed by date for easy lookup */
            const logsArray = data.logs || [];

            localStorage.setItem(
                LS_KEYS.LOGS,
                JSON.stringify(logsArray)
            );

            return logsArray;

        } catch (error) {
            console.warn("API error, falling back to localStorage:", error);
            /* If network fails, use cached localStorage data */
            const raw = localStorage.getItem(LS_KEYS.LOGS);
            return raw ? JSON.parse(raw) : {};
        }
    },


    /* ------------------------------------------
       SAVE A LOG ENTRY
       Takes a log object and saves it
       Returns { success: true/false, message: "..." }
    ------------------------------------------ */
    async saveLog(logEntry) {

        /* OFFLINE MODE — save to localStorage */
        if (CONFIG.OFFLINE_MODE || !CONFIG.SHEET_URL || CONFIG.SHEET_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE") {
            const existing = await this.loadLogs();

            if (!Array.isArray(existing)) {
                localStorage.setItem(
                    LS_KEYS.LOGS,
                    JSON.stringify([logEntry])
                );
            }
            else {

                existing.push(logEntry);

                localStorage.setItem(
                    LS_KEYS.LOGS,
                    JSON.stringify(existing)
                );
            }
            return { success: true, message: "Saved locally (offline mode)" };
        }

        /* ONLINE MODE — POST to Google Sheets */
        try {
            const response = await fetch(CONFIG.SHEET_URL, {
                method: "POST",
                /* Note: Google Apps Script needs text/plain, not application/json */
                headers: { "Content-Type": "text/plain" },
                body: JSON.stringify({
                    action: "saveLog",
                    log: logEntry
                })
            });

            if (!response.ok) throw new Error("Failed to save to sheet");

            const result = await response.json();

            /* Also update local cache so offline fallback stays fresh */
            const existing = await this.loadLogs();

            if (!Array.isArray(existing)) {
                localStorage.setItem(
                    LS_KEYS.LOGS,
                    JSON.stringify([logEntry])
                );
            }
            else {

                existing.push(logEntry);

                localStorage.setItem(
                    LS_KEYS.LOGS,
                    JSON.stringify(existing)
                );
            }

            return { success: true, message: result.message || "Saved to Google Sheets!" };

        } catch (error) {
            console.error("Save error:", error);

            /* Even if online save fails, save locally as backup */
            const existing = await this.loadLogs();

            if (!Array.isArray(existing)) {
                localStorage.setItem(
                    LS_KEYS.LOGS,
                    JSON.stringify([logEntry])
                );
            }
            else {

                existing.push(logEntry);

                localStorage.setItem(
                    LS_KEYS.LOGS,
                    JSON.stringify(existing)
                );
            }

            return {
                success: false,
                message: "Saved locally (sheet connection failed — check your URL in config.js)"
            };
        }
         },
        async saveAllLogs(logs) {

    localStorage.setItem(
        LS_KEYS.LOGS,
        JSON.stringify(logs)
    );

    return {
        success: true,
        message: "All logs updated"
    };
},
async deleteLog(logId) {

    try {

        await fetch(CONFIG.SHEET_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain"
            },
            body: JSON.stringify({
                action: "deleteLog",
                id: logId
            })
        });

        return {
            success: true
        };

    } catch (error) {

        console.error(
            "Delete failed:",
            error
        );

        return {
            success: false
        };
    }
},
   


    /* ------------------------------------------
       LOAD PHASE PROGRESS
       Returns an object: { 1: 30, 2: 10, 3: 0, ... }
       where the number is percentage complete (0–100)
    ------------------------------------------ */
    loadPhaseProgress() {
        /* Phase progress is always local — no need to sync to sheet */
        const raw = localStorage.getItem(LS_KEYS.PHASES);
        if (!raw) return {};
        return JSON.parse(raw);
    },


    /* ------------------------------------------
       SAVE PHASE PROGRESS
       Takes phaseId (1–8) and percentage (0–100)
    ------------------------------------------ */
    savePhaseProgress(phaseId, percentage) {
        const existing = this.loadPhaseProgress();
        existing[phaseId] = percentage;
        localStorage.setItem(LS_KEYS.PHASES, JSON.stringify(existing));
    },


    /* ------------------------------------------
       CALCULATE STREAK
       How many consecutive days has the user logged?
       Counts backwards from today
    ------------------------------------------ */
    calculateStreak(logs) {
        let streak = 0;
        const d = new Date();

        /* Go backwards day by day */
        for (let i = 0; i < 365; i++) {
            const key = d.toISOString().split("T")[0]; /* "YYYY-MM-DD" */

            if (logs[key]) {
                /* This day has a log — count it */
                streak++;
                /* Move to previous day */
                d.setDate(d.getDate() - 1);
            } else {
                /* No log for this day — streak is broken */
                /* But if it's today and no log yet, don't break streak */
                if (i === 0) {
                    d.setDate(d.getDate() - 1);
                    continue;
                }
                break;
            }
        }

        return streak;
    },


    /* ------------------------------------------
       CALCULATE TOTAL HOURS
       Adds up all hours from all log entries
    ------------------------------------------ */
    calculateTotalHours(logs) {
        return Object.values(logs).reduce((sum, entry) => {
            return sum + (parseFloat(entry.hours) || 0);
        }, 0);
    },


    /* ------------------------------------------
       CALCULATE AVERAGE MOOD
       Returns a score from 1–5 as a string like "4.2"
    ------------------------------------------ */
    calculateAvgMood(logs) {
        const entries = Object.values(logs);
        if (entries.length === 0) return null;

        const total = entries.reduce((sum, entry) => {
            /* Find the mood score from our MOODS array */
            const moodObj = getMoodByLabel(entry.mood);
            return sum + (moodObj ? moodObj.score : 3); /* default to 3 if not found */
        }, 0);

        return (total / entries.length).toFixed(1);
    },


    /* ------------------------------------------
       GET LAST 7 DAYS DATA
       Returns array of 7 objects, one per day
       [ { key: "2025-06-15", label: "Mon", log: {...} or null }, ... ]
    ------------------------------------------ */
    getLast7Days(logs) {
        const days = [];

        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);

            const key = d.toISOString().split("T")[0];
            const label = d.toLocaleDateString("en", { weekday: "short" }); /* "Mon", "Tue" etc */
            const isToday = i === 0;

            days.push({
                key,
                label,
                log: logs[key] || null,
                isToday
            });
        }

        return days;
    },


    /* ------------------------------------------
       CALCULATE OVERALL PROGRESS
       Average of all 8 phase percentages
    ------------------------------------------ */
    calculateOverallProgress(phaseProgress) {
        const total = PHASES.reduce((sum, phase) => {
            return sum + (phaseProgress[phase.id] || 0);
        }, 0);

        return Math.round(total / PHASES.length);
    }

};