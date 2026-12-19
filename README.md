# Frontend Mentor - Typing Speed Test solution

A responsive typing speed test built with HTML, CSS, and vanilla JavaScript. [Typing Speed Test challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/typing-speed-test). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [What I learned](#what-i-learned)
  - [Continued development](#continued-development)
  - [Useful resources](#useful-resources)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)
- [Acknowledgments](#acknowledgments)

**Note: Delete this note and update the table of contents based on what sections you keep.**

## Overview

### The challenge

The challenge was to build a typing speed test app that closely matches the provided designs.
Users should be able to:

### Test Controls

- Start a test by clicking the start button or by clicking the passage and typing
- Select a difficulty level (Easy, Medium, Hard) for passages of varying complexity
- Switch between "Timed (60s)" mode and "Passage" mode (timer counts up, no limit)
- Restart at any time to get a new random passage from the selected difficulty

#### Typing Experience

- See real-time WPM, accuracy, and time stats while typing
- See visual feedback showing correct characters (green), errors (red/underlined), and cursor position
- Correct mistakes with Backspace; accuracy updates based on the characters currently entered.

#### Results & Progress

- View results showing WPM, accuracy, and characters (correct/incorrect) after completing a test
- See a "Baseline Established!" message on their first test, setting their personal best
- See a "High Score Smashed!" celebration with confetti when beating their personal best
- Have their personal best persist across sessions via localStorage

#### UI & Responsiveness

- View the optimal layout depending on their device's screen size
- See hover and focus states for all interactive elements

### Screenshot

![Desktop preview of the Typing Speed Test application](screenshot.png)

### Links

- Solution URL: [solution](https://github.com/maria1186/typing-speed-test)
- Live Site URL: [live site](https://maria1186.github.io/typing-speed-test/)

## My process

### Built with

- Semantic HTML5 markup
- CSS
- Flexbox
- Vanilla JavaScript (ES6+)
- Web Storage API
- JSON (for storing and loading text passages)
- [canvas-confetti](https://github.com/catdad/canvas-confetti) (v1.6.0, bundled locally)

### What I learned

- **State & Local Storage:** I learned how to use `localStorage` to save and retrieve user progress, ensuring that high scores persist even after refreshing the page.
- **Timers & Real-Time Logic:** Working with `setInterval` helped me manage the countdown timer accurately and update the typing metrics in real time.
- **String & Array Manipulation:** I practiced using methods like `split()` and `map()` to break down the text passages into individual characters and track user input dynamically.
- **Local Dependencies:** Instead of relying on an external CDN link for the celebration animations, I bundled `canvas-confetti` (v1.6.0) locally in the project (`confetti.js`) to ensure zero external network dependencies and reliable offline performance.

### Continued development

In future projects, I want to continue focusing on:

- Writing cleaner, more modular JavaScript functions to handle complex state changes and edge cases more easily, while building the confidence to write this logic independently without constantly looking up references.

### Useful resources

- [The Modern JavaScript Tutorial](https://javascript.info/) - Great resource with clear explanations for core JavaScript concepts, array methods, and DOM events.
- [MDN: localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) - Helped me understand how to store and retrieve personal best scores in the browser.
- [MDN: setInterval()](https://developer.mozilla.org/en-US/docs/Web/API/Window/setInterval) - Useful reference for managing the countdown timer and updating the stats in real time.
- [canvas-confetti on GitHub](https://github.com/catdad/canvas-confetti) - The documentation for the confetti library used for the celebration effect at the end of the test (implemented via a custom lightweight local fallback script).

### AI Collaboration

During this project, I actively collaborated with AI tools to build, debug, and refine the JavaScript functionality and code documentation:

- **Tools Used:** Google AI Mode (Gemini) and GitHub Copilot (in VS Code).
- **How I Used Them:**
  - **JavaScript Development & Iteration:** I used Google AI Mode as a pair-programming partner to write the entire JavaScript logic from scratch. We went through about 10 iterations together—testing, refining edge cases, and adjusting the logic until everything worked smoothly.
  - **Code Review & Refactoring:** I used GitHub Copilot in VS Code to review my JavaScript code for potential errors and suggest improvements.

- **What Worked Well vs. What Didn't:**
  - _Worked well:_ The iterative back-and-forth with Google AI Mode was great for building the JavaScript step-by-step and understanding how each change affected the behavior. Once steered in the right direction, Copilot also helped optimize the final JS structure compared to my initial version.
  - _Didn't work as expected:_ When I asked Copilot to check my JavaScript for errors, it initially got carried away and over-edited the code, temporarily breaking existing functionality. I had to roll back parts of its changes and guide it more carefully before it actually improved the script.

## Author

- LinkedIn - [Maria Rangelova](https://www.linkedin.com/in/maria-rangelova-frontdeveloper/?locale=en-US)
- Frontend Mentor - [@maria1186](https://www.frontendmentor.io/profile/maria1186)

## Acknowledgments

Thanks to the [Frontend Mentor](https://frontendmentor.io) community for the challenge design and inspiration, as well as the creator of [canvas-confetti](https://github.com/catdad/canvas-confetti) for the celebration animation library.
