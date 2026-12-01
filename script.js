const notesStorageKey = "calorieTrackerDailyNotes";

function getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function readDailyNotes() {
    try {
        const stored = JSON.parse(localStorage.getItem(notesStorageKey) || "{}");
        return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
    } catch (error) {
        return {};
    }
}

function initializeDailyNotes() {
    const dateInput = document.getElementById("selected-date");
    const historySection = document.getElementById("history-message")?.closest("section");
    if (!dateInput || !historySection) return;

    if (!dateInput.value) dateInput.value = getLocalDateString();

    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "notes.css";
    document.head.appendChild(stylesheet);

    const section = document.createElement("section");
    section.className = "card daily-notes-card";
    section.innerHTML = `
        <div class="daily-notes-heading">
            <div>
                <h2>Daily Notes</h2>
                <p class="muted">Add a note about meals, energy, or how you felt today.</p>
            </div>
            <span class="daily-notes-date" id="daily-notes-date"></span>
        </div>
        <label for="daily-notes-input">Note for this date</label>
        <textarea id="daily-notes-input" rows="4" maxlength="1000" placeholder="Write a note (up to 1,000 characters)..."></textarea>
        <div class="daily-notes-actions">
            <span id="daily-notes-status" role="status" aria-live="polite"></span>
            <div>
                <button type="button" id="daily-notes-clear" class="secondary-btn">Clear</button>
                <button type="button" id="daily-notes-save">Save Note</button>
            </div>
        </div>`;
    historySection.insertAdjacentElement("afterend", section);

    const noteInput = section.querySelector("#daily-notes-input");
    const status = section.querySelector("#daily-notes-status");
    const dateLabel = section.querySelector("#daily-notes-date");
    const clearButton = section.querySelector("#daily-notes-clear");

    function loadNote() {
        const notes = readDailyNotes();
        noteInput.value = typeof notes[dateInput.value] === "string" ? notes[dateInput.value] : "";
        dateLabel.textContent = dateInput.value;
        status.textContent = "";
        clearButton.disabled = !noteInput.value;
    }

    section.querySelector("#daily-notes-save").addEventListener("click", () => {
        const notes = readDailyNotes();
        const text = noteInput.value.trim();
        if (text) {
            notes[dateInput.value] = text;
        } else {
            delete notes[dateInput.value];
        }

        try {
            localStorage.setItem(notesStorageKey, JSON.stringify(notes));
            status.textContent = text ? "Note saved." : "Empty note removed.";
            clearButton.disabled = !text;
        } catch (error) {
            status.textContent = "Unable to save. Check your browser storage settings.";
        }
    });

    clearButton.addEventListener("click", () => {
        noteInput.value = "";
        const notes = readDailyNotes();
        delete notes[dateInput.value];
        try {
            localStorage.setItem(notesStorageKey, JSON.stringify(notes));
            status.textContent = "Note cleared.";
            clearButton.disabled = true;
        } catch (error) {
            status.textContent = "Unable to clear. Check your browser storage settings.";
        }
    });

    noteInput.addEventListener("input", () => {
        status.textContent = "";
        clearButton.disabled = !noteInput.value;
    });
    dateInput.addEventListener("change", loadNote);
    loadNote();
}

document.addEventListener("DOMContentLoaded", () => {
    const chartHeading = document.getElementById("weekly-chart-heading");
    if (chartHeading) chartHeading.textContent = "7-Day Calorie Chart";
    initializeDailyNotes();
});
