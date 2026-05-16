/* ================================================
   ui.js — UI RENDERING
   
   This file contains all the functions that build
   and update the visible parts of the dashboard.
   
   Each function takes data and turns it into HTML.
   Nothing here fetches data — that's api.js's job.
   Nothing here handles events — that's app.js's job.
   
   FUNCTIONS:
   - UI.renderStats()          → 4 number cards
   - UI.renderWeekGrid()       → 7-day heatmap
   - UI.renderDashboardPhases()→ compact phase rows
   - UI.renderPhaseCards()     → full phase cards with sliders
   - UI.renderHistory()        → past log entries
   - UI.renderPhasePicker()    → phase buttons in log form
   - UI.fillLogForm()          → pre-fill form if log exists
   - UI.showToast()            → popup notification
   - UI.countUp()              → animated number counting
================================================ */

const UI = {

    /* ------------------------------------------
       RENDER STATS
       Updates the 4 number cards at the top
    ------------------------------------------ */
    renderStats(streak, totalDays, totalHours, avgMood) {

        /* Streak — with pulsing glow if > 0 */
        const streakEl = document.getElementById("stat-streak");
        this.countUp(streakEl, streak);
        if (streak > 0) streakEl.classList.add("pulse");

        /* Total days logged */
        const daysEl = document.getElementById("stat-days");
        this.countUp(daysEl, totalDays);

        /* Total hours — show one decimal */
        const hoursEl = document.getElementById("stat-hours");
        hoursEl.textContent = totalHours.toFixed(1) + "h";

        /* Average mood — show as X/5 */
        const moodEl = document.getElementById("stat-mood");
        moodEl.textContent = avgMood ? avgMood + "/5" : "—";
    },


    /* ------------------------------------------
       RENDER WEEK GRID
       The 7 day dots showing recent activity
    ------------------------------------------ */
    renderWeekGrid(days) {
        const container = document.getElementById("week-grid");
        container.innerHTML = ""; /* clear existing dots */

        days.forEach(({ key, label, log, isToday }, index) => {

            /* Wrapper for each day column */
            const dayEl = document.createElement("div");
            dayEl.className = "week-day";
            dayEl.style.animationDelay = `${index * 0.06}s`;

            /* Day label (Mon, Tue, etc.) */
            const labelEl = document.createElement("div");
            labelEl.className = "week-day__label";
            labelEl.textContent = label;

            /* The dot/box showing hours and mood */
            const dotEl = document.createElement("div");
            dotEl.className = "week-day__dot";

            if (log) {
                /* Day has a log — show it with green tint */
                dotEl.classList.add("has-log");

                /* Get mood emoji for this log */
                const moodObj = getMoodByLabel(log.mood);
                const emoji = moodObj ? moodObj.emoji : "😐";

                dotEl.innerHTML = `
          <span class="dot-hours">${parseFloat(log.hours).toFixed(1)}h</span>
          <span class="dot-emoji">${emoji}</span>
        `;

                /* Tooltip — shows on hover via title attribute */
                dotEl.title = `${formatDate(key)}\n${log.hours}h · ${log.mood}${log.win ? "\n🏆 " + log.win : ""}`;

            } else {
                /* No log — show empty dash */
                dotEl.innerHTML = `<span class="dot-empty">—</span>`;
                dotEl.title = formatDate(key) + " — no log";
            }

            /* "TODAY" label below today's dot */
            const todayLabel = document.createElement("div");
            todayLabel.className = "week-day__today";
            todayLabel.textContent = isToday ? "TODAY" : "";

            /* Assemble the day column */
            dayEl.appendChild(labelEl);
            dayEl.appendChild(dotEl);
            dayEl.appendChild(todayLabel);
            container.appendChild(dayEl);
        });
    },


    /* ------------------------------------------
       RENDER DASHBOARD PHASE LIST
       Compact rows with color-coded progress bars
    ------------------------------------------ */
    renderDashboardPhases(phaseProgress) {
        const container = document.getElementById("dashboard-phase-list");
        container.innerHTML = "";

        PHASES.forEach((phase, index) => {
            const pct = phaseProgress[phase.id] || 0;

            const row = document.createElement("div");
            row.className = "phase-row";
            row.style.animationDelay = `${index * 0.05}s`;

            row.innerHTML = `
        <!-- Colored phase number badge -->
        <div class="phase-row__num" style="
          background: ${phase.color}18;
          border: 1px solid ${phase.color}35;
          color: ${phase.color};
        ">P${phase.id}</div>

        <!-- Phase name and progress bar -->
        <div class="phase-row__info">
          <div class="phase-row__name">${phase.name}</div>
          <div class="phase-row__bar-wrap">
            <div class="phase-row__track">
              <!-- Width set by JS after render for animation -->
              <div class="phase-row__fill"
                   style="background: ${phase.color}; width: 0%"
                   data-target="${pct}">
              </div>
            </div>
            <div class="phase-row__pct">${pct}%</div>
          </div>
        </div>
      `;

            container.appendChild(row);
        });

        /* Animate bars after a short delay so the transition is visible */
        requestAnimationFrame(() => {
            setTimeout(() => {
                document.querySelectorAll(".phase-row__fill").forEach(bar => {
                    bar.style.width = bar.dataset.target + "%";
                });
            }, 100);
        });
    },


    /* ------------------------------------------
       UPDATE OVERALL PROGRESS BAR
    ------------------------------------------ */
    renderOverallProgress(pct) {
        document.getElementById("overall-pct").textContent = pct + "%";
        const bar = document.getElementById("overall-bar");
        /* Small delay so the CSS transition plays on load */
        setTimeout(() => { bar.style.width = pct + "%"; }, 150);
    },


    /* ------------------------------------------
       RENDER PHASE CARDS (Phases view)
       Full cards with sliders
    ------------------------------------------ */
    renderPhaseCards(phaseProgress, onSliderChange) {
        const container = document.getElementById("phases-list");
        container.innerHTML = "";

        PHASES.forEach((phase, index) => {
            const pct = phaseProgress[phase.id] || 0;
            const isDone = pct === 100;

            const card = document.createElement("div");
            card.className = "phase-card";
            /* Stagger animation delay */
            card.style.animationDelay = `${index * 0.07}s`;
            /* Colored left border using box-shadow hack */
            card.style.borderLeft = `3px solid ${phase.color}40`;

            card.innerHTML = `
        <div class="phase-card__header">
          <div class="phase-card__left">
            <!-- Numbered badge -->
            <div class="phase-card__num" style="
              background: ${phase.color}18;
              border: 1px solid ${phase.color};
              color: ${phase.color};
            ">P${phase.id}</div>

            <div>
              <div class="phase-card__title">
                ${phase.name}
                ${isDone ? '<span class="badge-done">✓ DONE</span>' : ""}
              </div>
              <div class="phase-card__months">${phase.months}</div>
            </div>
          </div>

          <!-- Big percentage number -->
          <div class="phase-card__pct" style="color: ${phase.color}">${pct}%</div>
        </div>

        <!-- Progress bar -->
        <div class="progress-track">
          <div class="progress-bar"
               id="phase-bar-${phase.id}"
               style="background: ${phase.color}; width: ${pct}%">
          </div>
        </div>

        <!-- Slider to update progress -->
        <input
          type="range"
          class="phase-slider"
          id="phase-slider-${phase.id}"
          min="0" max="100" step="1"
          value="${pct}"
          data-phase-id="${phase.id}"
          data-phase-color="${phase.color}"
        />

        <!-- Topic tags -->
        <div class="topic-tags">
          ${phase.topics.map(t => `
            <span class="topic-tag" style="
              background: ${phase.color}12;
              color: ${phase.color};
              border: 1px solid ${phase.color}28;
            ">${t}</span>
          `).join("")}
        </div>
      `;

            container.appendChild(card);

            /* Attach slider event after adding to DOM */
            const slider = card.querySelector(`#phase-slider-${phase.id}`);
            slider.addEventListener("input", (e) => {
                const newPct = parseInt(e.target.value);
                const phaseId = parseInt(e.target.dataset.phaseId);
                const color = e.target.dataset.phaseColor;

                /* Update the displayed percentage in real time */
                card.querySelector(".phase-card__pct").textContent = newPct + "%";

                /* Update the progress bar width */
                const bar = document.getElementById(`phase-bar-${phaseId}`);
                bar.style.width = newPct + "%";

                /* Show/hide the done badge */
                const titleEl = card.querySelector(".phase-card__title");
                const existing = titleEl.querySelector(".badge-done");
                if (newPct === 100 && !existing) {
                    titleEl.insertAdjacentHTML("beforeend", '<span class="badge-done">✓ DONE</span>');
                } else if (newPct < 100 && existing) {
                    existing.remove();
                }

                /* Update the slider's colored track fill using CSS */
                /* (pure CSS can't do this easily, so we use a gradient trick) */
                const pctDecimal = newPct / 100;
                slider.style.background = `linear-gradient(to right, ${color} ${newPct}%, var(--border) ${newPct}%)`;

                /* Call the callback in app.js to save the data */
                onSliderChange(phaseId, newPct);
            });

            /* Set initial slider fill color */
            slider.style.background = `linear-gradient(to right, ${phase.color} ${pct}%, var(--border) ${pct}%)`;
        });
    },


    /* ------------------------------------------
       RENDER PHASE PICKER (Log form)
       Small buttons to pick which phase you're on
    ------------------------------------------ */
    renderPhasePicker(selectedPhaseId) {
        const container = document.getElementById("phase-picker");
        container.innerHTML = "";

        PHASES.forEach(phase => {
            const btn = document.createElement("button");
            btn.className = "phase-pick-btn";
            btn.dataset.phaseId = phase.id;
            btn.textContent = `P${phase.id}: ${phase.name.split(" ")[0]}`;

            /* Highlight selected phase */
            if (phase.id === selectedPhaseId) {
                btn.classList.add("selected");
                btn.style.borderColor = phase.color;
                btn.style.color = phase.color;
                btn.style.background = phase.color + "15";
            }

            /* Click to select */
            btn.addEventListener("click", () => {
                /* Remove selected from all */
                container.querySelectorAll(".phase-pick-btn").forEach(b => {
                    b.classList.remove("selected");
                    b.style.borderColor = "";
                    b.style.color = "";
                    b.style.background = "";
                });
                /* Add selected to this one */
                btn.classList.add("selected");
                btn.style.borderColor = phase.color;
                btn.style.color = phase.color;
                btn.style.background = phase.color + "15";
            });

            container.appendChild(btn);
        });
    },


    /* ------------------------------------------
       FILL LOG FORM
       Pre-fills the form if user already logged today
    ------------------------------------------ */
    fillLogForm(log) {
        if (!log) return;

        /* Fill hours */
        document.getElementById("input-hours").value = log.hours || "";

        /* Fill topics, win, blocker */
        document.getElementById("input-topics").value = log.topics || "";
        document.getElementById("input-win").value = log.win || "";
        document.getElementById("input-blocker").value = log.blocker || "";

        /* Select the matching mood button */
        document.querySelectorAll(".mood-btn").forEach(btn => {
            btn.classList.remove("selected");
            if (btn.dataset.label === log.mood) {
                btn.classList.add("selected");
            }
        });

        /* Select the phase picker button */
        this.renderPhasePicker(log.phase || 1);

        /* Change button text to "update" */
        document.getElementById("btn-save-text").textContent = "UPDATE TODAY'S LOG";

        /* Update the log title */
        document.getElementById("log-title").textContent = "✅ TODAY LOGGED";
    },


    /* ------------------------------------------
       RENDER HISTORY
       List of all past log entries, newest first
    ------------------------------------------ */
    renderHistory(logs) {
        const container = document.getElementById("history-list");
        const loadingEl = document.getElementById("history-loading");
        const emptyEl = document.getElementById("history-empty");
        const summaryEl = document.getElementById("history-summary");

        container.innerHTML = "";
        loadingEl.classList.add("hidden");

        const entries = [...logs];

        if (entries.length === 0) {
            emptyEl.classList.remove("hidden");
            return;
        }

        emptyEl.classList.add("hidden");

        /* Total stats for summary line */
        const totalHours = API.calculateTotalHours(logs);
        summaryEl.textContent = `${entries.length} days logged · ${totalHours.toFixed(1)}h total`;

        /* Sort newest first */
        entries.sort(
            (a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
        );

        const today = getTodayKey();

        entries.forEach((log, index) => {
            const date = log.date;
            const isToday = date === today;
            const phase = getPhaseById(log.phase);
            const moodObj = getMoodByLabel(log.mood);

            const entry = document.createElement("div");
            entry.className = "history-entry";
            entry.style.animationDelay = `${Math.min(index * 0.04, 0.5)}s`; /* cap delay so it doesn't take forever */

            entry.innerHTML = `
        <div class="history-entry__top">
          <div class="history-entry__left">
            <div class="history-entry__date">${formatDate(date)}</div>
            ${isToday ? '<span class="mini-badge mini-badge--today">TODAY</span>' : ""}
            <!-- Phase badge -->
            <span style="
              padding: 2px 8px;
              border-radius: 99px;
              font-size: 10px;
              font-weight: 700;
              background: ${phase.color}15;
              color: ${phase.color};
              border: 1px solid ${phase.color}30;
            ">P${phase.id}</span>
          </div>
          <div class="history-entry__right">

  <button
    class="history-delete-btn"
    data-log-id="${log.id}"
    title="Delete log"
  >
    🗑
  </button>

  <div class="history-entry__emoji">
    ${moodObj ? moodObj.emoji : "😐"}
  </div>

  <div class="history-entry__hours">
    ${parseFloat(log.hours).toFixed(1)}h
  </div>

</div>

        ${log.topics ? `<div class="history-entry__topics">📚 ${log.topics}</div>` : ""}
        ${log.win ? `<div class="history-entry__win">🏆 ${log.win}</div>` : ""}
        ${log.blocker ? `<div class="history-entry__blocker">🚧 ${log.blocker}</div>` : ""}
      `;

            container.appendChild(entry);
            const deleteBtn =
                entry.querySelector(".history-delete-btn");

            deleteBtn.addEventListener("click", async () => {

                const confirmed =
                    confirm("Delete this log?");

                if (!confirmed) return;
                const removedProgress = calculateSmartProgress(
                    log.topics,
                    parseFloat(log.hours) || 0
                );

                const currentPhaseProgress =
                    AppState.phaseProgress[log.phase] || 0;

                AppState.phaseProgress[log.phase] =
                    Math.max(currentPhaseProgress - removedProgress, 0);

                localStorage.setItem(
                    "phaseProgress",
                    JSON.stringify(AppState.phaseProgress)
                );
                AppState.logs =
                    AppState.logs.filter(
                        item => item.id !== log.id
                    );

                await API.deleteLog(log.id);

                await API.saveAllLogs(AppState.logs);

                renderAll();

                UI.showToast("Log deleted");
            });
        });
    },


    /* ------------------------------------------
       SHOW TOAST
       Quick popup notification from the bottom
    ------------------------------------------ */
    showToast(message, type = "success") {
        const toast = document.getElementById("toast");
        document.getElementById("toast-message").textContent = message;

        /* Set color based on type */
        toast.className = "toast show toast--" + type;

        /* Auto-hide after 3 seconds */
        clearTimeout(this._toastTimer);
        this._toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 3000);
    },


    /* ------------------------------------------
       COUNT UP ANIMATION
       Animates a number from 0 to its target value
    ------------------------------------------ */
    countUp(element, targetValue, duration = 800) {
        const start = 0;
        const startTime = performance.now();

        const step = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            /* Ease out — fast at start, slow at end */
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + (targetValue - start) * eased);

            element.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                element.textContent = targetValue; /* ensure exact value at end */
            }
        };

        requestAnimationFrame(step);
    },


    /* ------------------------------------------
       SET LOG DATE DISPLAY
       Shows today's date on the log form
    ------------------------------------------ */
    setLogDate() {
        const today = getTodayKey();
        document.getElementById("log-date").textContent = formatDate(today);
    }

};