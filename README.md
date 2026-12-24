# 🔐 Hacker Escape Room

An interactive, browser-based web programming escape room built with vanilla **HTML**, **CSS**, and **JavaScript** following the **MVC (Model-View-Controller)** architecture.

You are locked in a server room and must break **6 random web programming locks** before running out of lives.

## 🌐 Live Demo
Play it live here: (https://hackerescaperoom.online
)

---

## ✨ Features
- **Dynamic Question Pool:** 16 web programming challenges covering HTML, CSS, JavaScript, HTTP, SQL, and MVC. Every playthrough randomly picks 6 questions for high replayability.
- **Hint System with Risk-Reward:** Stuck on a lock? Use a hint at the cost of a **+15s** time penalty.
- **Typewriter Terminal Effect:** Questions render character-by-character like a real hacker terminal (respects `prefers-reduced-motion`).
- **Synthesized Sound Effects:** Built-in Web Audio API feedback for correct answers, errors, hints, and escaping — no external audio files needed. Includes a sound toggle in the header.
- **Responsive Matrix Rain Background:** Full-screen animated canvas background that adapts cleanly to window resizing.
- **Personal Best & Score Sharing:** Saves your fastest escape time in `localStorage` and generates a shareable summary card when the game ends.
- **Smooth UX:** Auto-scrolls and auto-focuses the input field after unlocking each door.

---

## 🛠️ Tech Stack & Architecture
- **HTML5** — Semantic structure & accessibility attributes (`aria-live`, `aria-label`)
- **CSS3** — Responsive layout, glassmorphism header, shake/glitch animations, and reduced-motion support
- **JavaScript (ES6+)** — Clean **MVC** separation:
  - **Model:** Question pool, shuffling, answer validation, timer, lives, penalty logic, and `localStorage` persistence
  - **View:** DOM updates, typewriter effect, status bar, and end-game summary card
  - **Controller:** Game loop, event handling, sound triggers, and state coordination

---

## 🚀 Run Locally
No build tools or dependencies required.

```bash
git clone [https://github.com/aysenursol-dotcom/hacker-escape-room.git](https://github.com/aysenursol-dotcom/hacker-escape-room.git)
cd hacker-escape-room
