// ==========================================
// 1. GLOBAL VARIABLES & APPLICATION STATE
// ==========================================

let passagesData = null; // Loaded passages from data.json
let currentDifficulty = "easy"; // Current difficulty ("easy", "medium", "hard")
let currentMode = "timed"; // Current mode ("timed" - countdown, "passage" - full text)
let selectedText = ""; // Currently active passage text
let timer = null; // Reference to the setInterval timer
let timeLeft = 60; // Remaining time in seconds (for "timed" mode)
let timeElapsed = 0; // Elapsed time in seconds
let isTestRunning = false; // Whether the timer is currently running
let hasStartedTyping = false; // Whether the user has typed the first character
let hasEnded = false; // Whether the current test has finished

// Character and error counters
let totalTypedChars = 0;
let totalErrors = 0;
let currentCorrect = 0;
let currentIncorrect = 0;

// Load Personal Best (PB) score from localStorage
const storedPersonalBest = Number.parseInt(
  localStorage.getItem("typing_pb") || "0",
  10,
);
let personalBest =
  Number.isFinite(storedPersonalBest) && storedPersonalBest >= 0
    ? storedPersonalBest
    : 0;

// DOM element references (initialized on DOMContentLoaded)
let textDisplay;
let hiddenInput;
let wpmVal;
let accVal;
let timeVal;
let pbVal;
let startBtn;
let restartBtn;
let testScreen;
let resultsScreen;

// ==========================================
// 2. INITIALIZATION ON DOM LOAD
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  textDisplay = document.getElementById("text-display");
  hiddenInput = document.getElementById("hidden-input");
  wpmVal = document.getElementById("wpm-val");
  accVal = document.getElementById("acc-val");
  timeVal = document.getElementById("time-val");
  pbVal = document.getElementById("pb-val");
  startBtn = document.querySelector(".btn-start");
  restartBtn = document.querySelector(".btn-restart");
  testScreen = document.getElementById("test-screen");
  resultsScreen = document.getElementById("results-screen");

  // Display saved personal best in the UI
  if (pbVal) pbVal.innerText = String(personalBest);

  setupEventListeners();
  fetchPassages();
});

// ==========================================
// 3. DATA FETCHING & PASSAGE SETUP
// ==========================================

/**
 * Fetches typing passages from the local data.json file.
 */
async function fetchPassages() {
  try {
    const response = await fetch("./data.json");
    if (!response.ok) {
      throw new Error(`Failed to load passages: ${response.status}`);
    }

    passagesData = await response.json();
    loadPassage();
  } catch (error) {
    console.error("Failed to fetch passages:", error);
    if (textDisplay) {
      textDisplay.innerText =
        "Error loading passages from data.json.Please run the project via localhost.";
    }
  }
}

/**
 * Selects a random passage based on the current difficulty
 * and renders each character inside an individual <span> element.
 */
function loadPassage() {
  if (!passagesData) return;

  const list = passagesData[currentDifficulty];
  if (!Array.isArray(list) || list.length === 0) {
    if (textDisplay) {
      textDisplay.innerText = `No passages found for difficulty: ${currentDifficulty}`;
    }
    return;
  }

  // Pick a random passage from the selected difficulty list
  const randomPassage = list[Math.floor(Math.random() * list.length)];
  selectedText =
    randomPassage && typeof randomPassage.text === "string"
      ? randomPassage.text
      : "";

  if (!selectedText) {
    if (textDisplay) textDisplay.innerText = "The selected passage is empty.";
    return;
  }

  // Split text into characters and wrap each in a <span>
  if (textDisplay) {
    textDisplay.classList.add("blur-text");
    textDisplay.innerHTML = selectedText
      .split("")
      .map((char, index) => {
        if (index === 0) return `<span class="cursor">${char}</span>`;
        return `<span>${char}</span>`;
      })
      .join("");
  }

  // Show the start overlay/button
  const startContainer = document.querySelector(".start-container");
  if (startContainer) startContainer.classList.remove("hidden");

  resetStats();
}

/**
 * Resets all counters, timers, and the hidden input field before a new test.
 */
function resetStats() {
  clearInterval(timer);
  timer = null;
  isTestRunning = false;
  hasStartedTyping = false;
  hasEnded = false;
  timeLeft = currentMode === "timed" ? 60 : 0;
  timeElapsed = 0;
  totalTypedChars = 0;
  totalErrors = 0;
  currentCorrect = 0;
  currentIncorrect = 0;

  if (timeVal) {
    timeVal.innerText = currentMode === "timed" ? "0:60" : "0s";
  }
  if (wpmVal) wpmVal.innerText = "0";
  if (accVal) accVal.innerText = "100%";
  if (hiddenInput) {
    hiddenInput.value = "";
    hiddenInput.disabled = false;
  }
}

// ==========================================
// 4. TEST LOGIC, TIMER & TYPING HANDLERS
// ==========================================

/**
 * Unblurs the passage text, hides the start button, and focuses the hidden input.
 */
function activateTestUI(event) {
  if (event && typeof event.preventDefault === "function") {
    event.preventDefault();
  }

  if (hasEnded === true) {
    return;
  }

  if (textDisplay) textDisplay.classList.remove("blur-text");

  const startContainer = document.querySelector(".start-container");
  if (startContainer) startContainer.classList.add("hidden");

  if (hiddenInput) {
    if (!hasStartedTyping) hiddenInput.value = "";
    hiddenInput.disabled = false;
    hiddenInput.focus();
  }
}

/**
 * Starts the interval timer when the user types the first character.
 */
function startTest() {
  if (isTestRunning === true || hasEnded === true) {
    return;
  }

  isTestRunning = true;
  hasStartedTyping = true;

  timer = setInterval(() => {
    timeElapsed++;

    if (currentMode === "timed") {
      timeLeft--;
      const seconds = timeLeft < 10 ? `0${timeLeft}` : String(timeLeft);
      if (timeVal) timeVal.innerText = `0:${seconds}`;

      // End the test when the 60-second countdown reaches zero
      if (timeLeft <= 0) {
        endTest();
        return;
      }
    } else if (timeVal) {
      // In "passage" mode, count elapsed time upwards
      timeVal.innerText = `${timeElapsed}s`;
    }

    calculateLiveStats();
  }, 1000);
}

/**
 * Calculates and updates live Words Per Minute (WPM) and Accuracy.
 * Standard WPM formula: (total typed characters / 5) / elapsed minutes.
 */
function calculateLiveStats() {
  if (timeElapsed <= 0) return;

  const minutes = timeElapsed / 60;
  const wpm = Math.max(0, Math.round(totalTypedChars / 5 / minutes));
  if (wpmVal) wpmVal.innerText = String(wpm);

  const accuracy =
    totalTypedChars > 0
      ? Math.round(((totalTypedChars - totalErrors) / totalTypedChars) * 100)
      : 100;
  if (accVal) accVal.innerText = `${accuracy}%`;
}

/**
 * Compares typed input against the target text character by character
 * and applies appropriate CSS classes ("correct", "incorrect", "cursor").
 */
function updateCharacterStats(typedText) {
  if (!textDisplay) return;

  const spans = textDisplay.querySelectorAll("span");
  currentCorrect = 0;
  currentIncorrect = 0;

  spans.forEach((span, index) => {
    const typedChar = typedText[index];
    span.classList.remove("cursor", "correct", "incorrect");

    // Place cursor on the next character to be typed
    if (typedChar == null) {
      if (index === typedText.length) span.classList.add("cursor");
    } else if (typedChar === selectedText[index]) {
      span.classList.add("correct");
      currentCorrect++;
    } else {
      span.classList.add("incorrect");
      currentIncorrect++;
    }
  });

  totalErrors = currentIncorrect;
}

/**
 * Handles keystrokes inside the hidden input field.
 */
function handleTyping(event) {
  if (!hiddenInput || hasEnded === true) {
    return;
  }

  // Strip line breaks (Enter key) so they don't break character comparison
  if (
    (event && event.inputType === "insertLineBreak") ||
    hiddenInput.value.endsWith("\n")
  ) {
    hiddenInput.value = hiddenInput.value.replace(/[\r\n]/g, "");
    return;
  }

  // Start the timer on the first typed character
  if (!hasStartedTyping && hiddenInput.value.length > 0) {
    startTest();
  }

  const typedText = hiddenInput.value;
  totalTypedChars = typedText.length;
  updateCharacterStats(typedText);
  calculateLiveStats();

  // Finish the test once the user has typed the entire passage
  if (typedText.length >= selectedText.length) {
    endTest();
  }
}

// ==========================================
// 5. TEST COMPLETION & RESULTS SCREEN
// ==========================================

/**
 * Stops the timer, calculates final metrics, updates the personal best,
 * and switches to the results screen.
 */
function endTest() {
  if (hasEnded === true) {
    return;
  }
  hasEnded = true;

  clearInterval(timer);
  timer = null;
  isTestRunning = false;

  if (hiddenInput) hiddenInput.disabled = true;

  calculateLiveStats();
  const finalWpm =
    wpmVal && wpmVal.innerText ? Number.parseInt(wpmVal.innerText, 10) || 0 : 0;
  const finalAcc =
    totalTypedChars > 0
      ? `${Math.max(0, Math.round((currentCorrect / totalTypedChars) * 100))}%`
      : "100%";

  // Populate final stats on the results screen
  if (accVal) accVal.innerText = finalAcc;
  if (document.getElementById("res-wpm")) {
    document.getElementById("res-wpm").innerText = String(finalWpm);
  }
  if (document.getElementById("res-acc")) {
    document.getElementById("res-acc").innerText = finalAcc;
  }
  if (document.getElementById("res-chars-correct")) {
    document.getElementById("res-chars-correct").innerText =
      String(currentCorrect);
  }
  if (document.getElementById("res-chars-incorrect")) {
    document.getElementById("res-chars-incorrect").innerText =
      String(currentIncorrect);
  }

  // Set result messaging based on whether a new personal best was achieved
  const title = document.getElementById("result-title");
  const message = document.getElementById("result-message");
  const buttonText = document.getElementById("btn-restart-text");

  if (personalBest === 0) {
    if (title) title.innerText = "Baseline Established!";
    if (message) {
      message.innerText =
        "You've set the bar. Now the real challenge begins—time to beat it.";
    }
    if (buttonText) buttonText.innerText = "Beat This Score";
    personalBest = finalWpm;
  } else if (finalWpm > personalBest) {
    if (title) title.innerText = "High Score Smashed!";
    if (message) {
      message.innerText = "You're getting faster. That was incredible typing.";
    }
    if (buttonText) buttonText.innerText = "Beat This Score";
    personalBest = finalWpm;

    // Trigger confetti celebration if the library is available
    if (typeof confetti === "function") confetti();
  } else {
    if (title) title.innerText = "Test Complete!";
    if (message) {
      message.innerText = "Solid run. Keep pushing to beat your high score.";
    }
    if (buttonText) buttonText.innerText = "Go Again";
  }

  // Persist updated personal best to localStorage
  localStorage.setItem("typing_pb", String(personalBest));
  if (pbVal) pbVal.innerText = String(personalBest);

  // Switch from test screen to results screen
  if (testScreen) testScreen.classList.add("hidden");
  if (resultsScreen) resultsScreen.classList.remove("hidden");
}

// ==========================================
// 6. EVENT LISTENERS & UI CONTROLS
// ==========================================
/**
Attaches event listeners to inputs, action buttons, and setting controls.
*/
function setupEventListeners() {
  if (hiddenInput) {
    hiddenInput.addEventListener("input", handleTyping);
  }

  // Activate typing area when clicking on the text or Start button
  if (textDisplay) {
    textDisplay.addEventListener("click", activateTestUI);
  }
  if (startBtn) {
    startBtn.addEventListener("click", activateTestUI);
  }

  // Restart test from the results screen
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      if (resultsScreen) resultsScreen.classList.add("hidden");
      if (testScreen) testScreen.classList.remove("hidden");
      loadPassage();
    });
  }

  // Configure difficulty buttons (Easy / Medium / Hard)
  setupChoiceGroup("difficulty-settings", "data-diff", "easy", (value) => {
    currentDifficulty = value;
    loadPassage();
  });

  // Configure mode buttons (Timed / Passage)
  setupChoiceGroup("mode-settings", "data-mode", "timed", (value) => {
    currentMode = value;
    loadPassage();
  });
}

/**
 * Helper function to manage toggle button groups and update aria-pressed states.
 */
function setupChoiceGroup(groupId, attributeName, defaultValue, onChange) {
  const group = document.getElementById(groupId);
  if (!group) return;

  const buttons = group.querySelectorAll(".btn");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      // Remove active state from all buttons in the group
      buttons.forEach((item) => {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });

      // Set active state on the clicked button
      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");

      const value = button.getAttribute(attributeName) || defaultValue;
      onChange(value);
    });
  });
}
