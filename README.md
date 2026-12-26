# Holiday Housie

A modern, Christmas-themed **Housie / Tambola / Bingo** random number generator (`01`–`90`) built with vanilla HTML, CSS, and JavaScript.

## Features

- **Ornament Number Caller**: Displays the current drawn number inside an animated Christmas bauble with a `Space` keyboard shortcut.
- **1–90 Master Board & Call Order**: Switch between a `10 × 9` verification grid highlighting called numbers (with the latest call in gold) and a chronological call history list.
- **Recent Calls & Live Counters**: Tracks the latest 5 numbers called alongside live `Called` and `Left` counters in the header.
- **Festive Atmosphere**: Includes a gentle canvas snowfall effect (respects `prefers-reduced-motion`) and a toggleable Web Audio API chime.
- **Safe Reset**: Two-step inline confirmation before clearing the board.

## Project Structure

- `index.html` — Page structure and semantic layout
- `style.css` — Frosted-glass Christmas theme, ornament styling, and responsive `10 × 9` board
- `app.js` — Number generation, board/history state, snowfall, keyboard shortcuts, and chime
- `res/dice.svg` — App favicon

## Usage

Open `index.html` directly in any modern web browser, or serve the folder with any static file server.
