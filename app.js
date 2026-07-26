"use strict";

/*
 * Add the final public GitHub repository URL here after creating it.
 * Example:
 * const REPOSITORY_URL =
 *   "https://github.com/FAIZANMUHAMMAD-311/pf-2025-gomoku-coursework";
 */
const REPOSITORY_URL = "https://github.com/FAIZANMUHAMMAD-311/pf-2025-gomoku-coursework";

function createBoard(rows, cols) {
  return Array.from(
    { length: rows },
    () => Array(cols).fill(null),
  );
}

function isInside(rows, cols, row, col) {
  return (
    row >= 0 &&
    row < rows &&
    col >= 0 &&
    col < cols
  );
}

function findWinningLine(
  board,
  rows,
  cols,
  winCount,
  symbol,
) {
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if (board[row][col] !== symbol) {
        continue;
      }

      for (const [rowStep, colStep] of directions) {
        const line = [];

        for (
          let offset = 0;
          offset < winCount;
          offset += 1
        ) {
          const nextRow = row + rowStep * offset;
          const nextCol = col + colStep * offset;

          if (
            !isInside(
              rows,
              cols,
              nextRow,
              nextCol,
            ) ||
            board[nextRow][nextCol] !== symbol
          ) {
            break;
          }

          line.push([nextRow, nextCol]);
        }

        if (line.length === winCount) {
          return line;
        }
      }
    }
  }

  return null;
}

function isBoardFull(board) {
  return board.every((row) =>
    row.every((cell) => cell !== null),
  );
}

function wouldWin(
  board,
  rows,
  cols,
  winCount,
  row,
  col,
  symbol,
) {
  if (board[row][col] !== null) {
    return false;
  }

  board[row][col] = symbol;

  const result = Boolean(
    findWinningLine(
      board,
      rows,
      cols,
      winCount,
      symbol,
    ),
  );

  board[row][col] = null;

  return result;
}

function getAvailableCells(board) {
  const cells = [];

  for (let row = 0; row < board.length; row += 1) {
    for (
      let col = 0;
      col < board[row].length;
      col += 1
    ) {
      if (board[row][col] === null) {
        cells.push([row, col]);
      }
    }
  }

  return cells;
}

function findComputerMove(
  board,
  rows,
  cols,
  winCount,
  computerSymbol,
  opponentSymbol,
) {
  const cells = getAvailableCells(board);

  /*
   * First priority:
   * complete an immediate winning line.
   */
  for (const [row, col] of cells) {
    if (
      wouldWin(
        board,
        rows,
        cols,
        winCount,
        row,
        col,
        computerSymbol,
      )
    ) {
      return [row, col];
    }
  }

  /*
   * Second priority:
   * block the opponent's immediate winning move.
   */
  for (const [row, col] of cells) {
    if (
      wouldWin(
        board,
        rows,
        cols,
        winCount,
        row,
        col,
        opponentSymbol,
      )
    ) {
      return [row, col];
    }
  }

  /*
   * Third priority:
   * use the centre cell when available.
   */
  const centerRow = Math.floor(rows / 2);
  const centerCol = Math.floor(cols / 2);

  if (board[centerRow][centerCol] === null) {
    return [centerRow, centerCol];
  }

  /*
   * Final fallback:
   * choose another available position.
   */
  return (
    cells[Math.floor(Math.random() * cells.length)] ??
    null
  );
}

const game = {
  rows: 15,
  cols: 15,
  winCount: 5,
  mode: "pvc",
  players: [],
  board: [],
  currentPlayer: 0,
  moves: [],
  active: false,
  locked: false,
};

function initializeBrowserGame() {
  const setupForm =
    document.querySelector("#setup-form");

  const boardElement =
    document.querySelector("#board");

  const statusElement =
    document.querySelector("#game-status");

  const turnNameElement =
    document.querySelector("#turn-name");

  const turnSymbolElement =
    document.querySelector("#turn-symbol");

  const activityLog =
    document.querySelector("#activity-log");

  const moveCount =
    document.querySelector("#move-count");

  const setupError =
    document.querySelector("#setup-error");

  const restartButton =
    document.querySelector("#restart-button");

  const clearLogButton =
    document.querySelector("#clear-log-button");

  const playerTwoLabel =
    document.querySelector("#player-two-label");

  const playerTwoName =
    document.querySelector("#player-two-name");

  const playerOneSymbolInput =
    document.querySelector("#player-one-symbol");

  const playerTwoSymbolInput =
    document.querySelector("#player-two-symbol");

  const playerOneMini =
    document.querySelector(".player-one-mini");

  const playerTwoMini =
    document.querySelector(".player-two-mini");

  const resultBanner =
    document.querySelector("#result-banner");

  const resultMark =
    document.querySelector("#result-mark");

  const resultTitle =
    document.querySelector("#result-title");

  const resultCopy =
    document.querySelector("#result-copy");

  const resultRestartButton =
    document.querySelector(
      "#result-restart-button",
    );

  const repositoryButton =
    document.querySelector("#repository-button");

  function selectedMode() {
    return setupForm.elements.mode.value;
  }

  function configureRepositoryButton() {
    if (!repositoryButton || !REPOSITORY_URL) {
      return;
    }

    repositoryButton.href = REPOSITORY_URL;
    repositoryButton.hidden = false;
  }

  function syncPlayerSymbolPreview() {
    const firstSymbol =
      playerOneSymbolInput.value.trim() || "X";

    const secondSymbol =
      playerTwoSymbolInput.value.trim() || "O";

    playerOneMini.textContent =
      firstSymbol.slice(0, 1);

    playerTwoMini.textContent =
      secondSymbol.slice(0, 1);
  }

  function syncModeFields() {
    const computerMode =
      selectedMode() === "pvc";

    playerTwoLabel.textContent =
      computerMode
        ? "Computer player"
        : "Player 2";

    if (
      computerMode &&
      (
        playerTwoName.value.trim() === "" ||
        playerTwoName.value === "Player 2"
      )
    ) {
      playerTwoName.value = "Computer";
    }

    if (
      !computerMode &&
      playerTwoName.value === "Computer"
    ) {
      playerTwoName.value = "Player 2";
    }
  }

  function readSetup() {
    const rows = Number(
      document.querySelector("#rows").value,
    );

    const cols = Number(
      document.querySelector("#cols").value,
    );

    const winCount = Number(
      document.querySelector("#win-count").value,
    );

    const firstName = document
      .querySelector("#player-one-name")
      .value
      .trim();

    const secondName =
      playerTwoName.value.trim();

    const firstSymbol =
      playerOneSymbolInput.value.trim();

    const secondSymbol =
      playerTwoSymbolInput.value.trim();

    if (
      !Number.isInteger(rows) ||
      rows < 5 ||
      rows > 20
    ) {
      throw new Error(
        "Rows must be a whole number from 5 to 20.",
      );
    }

    if (
      !Number.isInteger(cols) ||
      cols < 5 ||
      cols > 20
    ) {
      throw new Error(
        "Columns must be a whole number from 5 to 20.",
      );
    }

    if (
      !Number.isInteger(winCount) ||
      winCount < 3 ||
      winCount > Math.max(rows, cols)
    ) {
      throw new Error(
        "The winning count must fit within the selected board.",
      );
    }

    if (!firstName || !secondName) {
      throw new Error(
        "Both players need a name.",
      );
    }

    if (
      firstSymbol.length !== 1 ||
      secondSymbol.length !== 1
    ) {
      throw new Error(
        "Each symbol must be exactly one character.",
      );
    }

    if (
      firstSymbol === "-" ||
      secondSymbol === "-"
    ) {
      throw new Error(
        "The dash is reserved for an empty cell.",
      );
    }

    if (
      firstSymbol.toLowerCase() ===
      secondSymbol.toLowerCase()
    ) {
      throw new Error(
        "Player symbols must be different.",
      );
    }

    return {
      rows,
      cols,
      winCount,
      mode: selectedMode(),
      players: [
        {
          name: firstName,
          symbol: firstSymbol,
        },
        {
          name: secondName,
          symbol: secondSymbol,
        },
      ],
    };
  }

  function setStatus(message) {
    statusElement.textContent = message;
  }

  function hideResultBanner() {
    resultBanner.hidden = true;
    resultBanner.classList.remove("draw-result");
  }

  function updateTurnCard() {
    if (game.players.length === 0) {
      turnNameElement.textContent =
        "Not started";

      turnSymbolElement.textContent = "—";
      turnSymbolElement.style.background =
        "var(--player-two)";

      return;
    }

    const player =
      game.players[game.currentPlayer];

    turnNameElement.textContent = player.name;
    turnSymbolElement.textContent = player.symbol;

    turnSymbolElement.style.background =
      game.currentPlayer === 0
        ? "var(--player-one)"
        : "var(--player-two)";
  }

  function updateMoveCount() {
    const totalMoves = game.moves.length;

    moveCount.textContent =
      `${totalMoves} ${
        totalMoves === 1 ? "move" : "moves"
      }`;
  }

  function resetActivity() {
    activityLog.replaceChildren();

    const item = document.createElement("li");

    item.className = "empty-log";
    item.textContent = "A new game has started.";

    activityLog.append(item);

    updateMoveCount();
  }

  function logMove(player, row, col) {
    const previousPlaceholder =
      activityLog.querySelector(".empty-log");

    if (previousPlaceholder) {
      previousPlaceholder.remove();
    }

    const item = document.createElement("li");

    item.textContent =
      `${player.name} placed ${player.symbol} ` +
      `at row ${row + 1}, column ${col + 1}.`;

    activityLog.append(item);
    activityLog.scrollTop =
      activityLog.scrollHeight;

    updateMoveCount();
  }

  function renderBoard(winningLine = null) {
    boardElement.replaceChildren();
    boardElement.classList.remove("empty-board");

    boardElement.style.gridTemplateColumns =
      `repeat(${game.cols}, auto)`;

    const winningKeys = new Set(
      (winningLine ?? []).map(
        ([row, col]) => `${row}:${col}`,
      ),
    );

    for (
      let row = 0;
      row < game.rows;
      row += 1
    ) {
      for (
        let col = 0;
        col < game.cols;
        col += 1
      ) {
        const cell =
          document.createElement("button");

        const symbol =
          game.board[row][col];

        const playerIndex =
          game.players.findIndex(
            (player) =>
              player.symbol === symbol,
          );

        cell.type = "button";
        cell.className = "board-cell";

        cell.dataset.row = String(row);
        cell.dataset.col = String(col);

        cell.setAttribute(
          "role",
          "gridcell",
        );

        cell.setAttribute(
          "aria-label",
          symbol === null
            ? (
              `Empty cell, row ${row + 1}, ` +
              `column ${col + 1}`
            )
            : (
              `${game.players[playerIndex].name}'s ` +
              `${symbol}, row ${row + 1}, ` +
              `column ${col + 1}`
            ),
        );

        if (playerIndex >= 0) {
          cell.dataset.player =
            String(playerIndex);
        }

        if (
          winningKeys.has(`${row}:${col}`)
        ) {
          cell.classList.add("winning");
        }

        const computerTurn =
          game.mode === "pvc" &&
          game.currentPlayer === 1;

        cell.disabled =
          !game.active ||
          game.locked ||
          symbol !== null ||
          computerTurn;

        cell.addEventListener(
          "click",
          () => makeMove(row, col),
        );

        boardElement.append(cell);
      }
    }
  }

  function finishGame(
    message,
    winningLine = null,
  ) {
    game.active = false;
    game.locked = false;

    const isDraw = winningLine === null;

    setStatus(message);
    renderBoard(winningLine);
    updateTurnCard();

    resultBanner.hidden = false;

    resultBanner.classList.toggle(
      "draw-result",
      isDraw,
    );

    resultMark.textContent =
      isDraw ? "=" : "✓";

    resultTitle.textContent =
      isDraw ? "Match Drawn" : "Victory!";

    resultCopy.textContent =
      isDraw
        ? (
          "The board is full and neither player " +
          "completed the required line."
        )
        : (
          `${message}. A line of ` +
          `${game.winCount} stones has been completed.`
        );

    window.requestAnimationFrame(() => {
      resultRestartButton.focus();
    });
  }

  function scheduleComputerMove() {
    game.locked = true;

    setStatus("Computer is thinking…");
    renderBoard();

    window.setTimeout(() => {
      const move = findComputerMove(
        game.board,
        game.rows,
        game.cols,
        game.winCount,
        game.players[1].symbol,
        game.players[0].symbol,
      );

      game.locked = false;

      if (move && game.active) {
        makeMove(move[0], move[1]);
      }
    }, 360);
  }

  function nextTurn() {
    game.currentPlayer =
      (game.currentPlayer + 1) %
      game.players.length;

    updateTurnCard();
    renderBoard();

    if (
      game.mode === "pvc" &&
      game.currentPlayer === 1 &&
      game.active
    ) {
      scheduleComputerMove();
      return;
    }

    if (game.active) {
      setStatus(
        `${game.players[game.currentPlayer].name}'s turn`,
      );
    }
  }

  function makeMove(row, col) {
    if (
      !game.active ||
      game.locked ||
      game.board[row][col] !== null
    ) {
      return;
    }

    const player =
      game.players[game.currentPlayer];

    game.board[row][col] =
      player.symbol;

    game.moves.push({
      row,
      col,
      player: game.currentPlayer,
    });

    logMove(player, row, col);

    const winningLine = findWinningLine(
      game.board,
      game.rows,
      game.cols,
      game.winCount,
      player.symbol,
    );

    /*
     * Win must be checked before draw.
     * This prevents a winning final move from being
     * incorrectly reported as a draw.
     */
    if (winningLine) {
      finishGame(
        `${player.name} wins`,
        winningLine,
      );

      return;
    }

    if (isBoardFull(game.board)) {
      finishGame("Match drawn");
      return;
    }

    nextTurn();
  }

  function beginGame(
    configuration,
    keepStartingPlayer = false,
  ) {
    game.rows = configuration.rows;
    game.cols = configuration.cols;
    game.winCount =
      configuration.winCount;

    game.mode = configuration.mode;
    game.players =
      configuration.players;

    game.board =
      createBoard(game.rows, game.cols);

    game.moves = [];

    game.currentPlayer =
      keepStartingPlayer
        ? game.currentPlayer
        : Math.floor(Math.random() * 2);

    game.active = true;
    game.locked = false;

    setupError.hidden = true;

    restartButton.disabled = false;
    clearLogButton.disabled = false;

    hideResultBanner();
    resetActivity();
    updateTurnCard();
    renderBoard();

    setStatus(
      `${game.players[game.currentPlayer].name} starts`,
    );

    if (
      game.mode === "pvc" &&
      game.currentPlayer === 1
    ) {
      scheduleComputerMove();
    }
  }

  setupForm.addEventListener(
    "change",
    (event) => {
      if (event.target.name === "mode") {
        syncModeFields();
      }
    },
  );

  playerOneSymbolInput.addEventListener(
    "input",
    syncPlayerSymbolPreview,
  );

  playerTwoSymbolInput.addEventListener(
    "input",
    syncPlayerSymbolPreview,
  );

  setupForm.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();

      try {
        beginGame(readSetup());
      }
      catch (error) {
        setupError.textContent =
          error instanceof Error
            ? error.message
            : "Unable to start the game.";

        setupError.hidden = false;
      }
    },
  );

  restartButton.addEventListener(
    "click",
    () => {
      if (game.players.length === 0) {
        return;
      }

      beginGame(
        {
          rows: game.rows,
          cols: game.cols,
          winCount: game.winCount,
          mode: game.mode,
          players: game.players,
        },
        true,
      );
    },
  );

  resultRestartButton.addEventListener(
    "click",
    () => {
      restartButton.click();
    },
  );

  clearLogButton.addEventListener(
    "click",
    () => {
      activityLog.replaceChildren();

      const item =
        document.createElement("li");

      item.className = "empty-log";
      item.textContent = "Activity cleared.";

      activityLog.append(item);
    },
  );

  syncModeFields();
  syncPlayerSymbolPreview();
  configureRepositoryButton();
}

if (typeof document !== "undefined") {
  window.addEventListener(
    "DOMContentLoaded",
    initializeBrowserGame,
  );
}

if (
  typeof module !== "undefined" &&
  module.exports
) {
  module.exports = {
    createBoard,
    findWinningLine,
    isBoardFull,
    wouldWin,
    findComputerMove,
  };
}