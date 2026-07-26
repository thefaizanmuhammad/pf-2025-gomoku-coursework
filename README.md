# Gomoku — Programming Fundamentals Coursework

A configurable Gomoku-style strategy game originally developed in C++ for Windows Console and recreated as a playable browser experience using HTML, CSS, and Vanilla JavaScript.

## Project overview

The original coursework supports a configurable board, custom player names and symbols, mouse-based placement, multiple human players, Human vs Computer mode, horizontal/vertical/diagonal win detection, and draw detection.

The browser recreation presents the same core game as a clean two-player experience suitable for a public coursework portfolio.

## Features

- Configurable rows, columns, and winning count
- Human vs Human mode
- Human vs Computer mode
- Random starting player
- Horizontal, vertical, and both diagonal wins
- Computer strategy: win, block, then select an available move
- Full-board draw detection
- Responsive board
- Keyboard-accessible cells
- Activity log and move count
- Restart controls

## C++ corrections

The fixed source keeps the original structure and naming while correcting a small set of reliability issues:

- validates mode, board size, winning count, and number of players
- limits player count to the existing array capacity
- forces exactly two players in Human vs Computer mode
- rejects duplicate symbols and the reserved `-` symbol
- accepts player names containing spaces
- checks the Windows console event type before reading mouse data
- draws a clicked symbol at the correct console row offset
- checks victory before checking for a draw
- places the draw message below the configured board

The untouched uploaded source is also preserved under `cpp/original/`.

## Repository structure

```text
.
├── cpp/
│   ├── BSCS25040_Project02.cpp
│   └── original/
│       └── BSCS25040_Project02_original.cpp
├── docs/
│   ├── feature-parity.md
│   └── fixes.md
├── app.js
├── index.html
├── styles.css
└── vercel.json
```

## Run the browser version

Open `index.html` through a local static server, for example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Run the C++ version

The C++ application uses `windows.h`, `conio.h`, Windows console colors, cursor positioning, and mouse input. Compile and run it on Windows using a compatible C++ compiler or Visual Studio.

## Deployment

The website is static and can be deployed directly to Vercel from the repository root. No build command or framework configuration is required.

## Coursework scope

This project intentionally keeps the original straightforward computer strategy rather than replacing it with a complex search algorithm. The aim is to preserve the Programming Fundamentals coursework logic while making the result accessible in a browser.
