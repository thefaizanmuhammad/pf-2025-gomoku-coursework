# Minimal C++ corrections

The fixed file is intentionally close to the submitted source. It does not redesign the game or replace the original algorithms.

## Correctness

1. Victory is checked before draw, so a winning move in the final empty cell is not reported as a draw.
2. The immediate console echo for a mouse move uses the board's row offset (`row + 4`).
3. The draw message is placed relative to the selected board height.

## Input safety

1. Mode must be `1` or `2`.
2. Rows stay within `1..MAXROW`.
3. Columns stay within `1..MAXCOL`.
4. Winning count must be at least `2` and must fit in one board dimension.
5. Human-player count stays within `2..CAPACITY`.
6. Human vs Computer mode uses exactly two players because its opponent logic is two-player logic.
7. Symbols must be unique and cannot use `-`, which represents an empty cell.
8. Player names may include spaces.

## Windows mouse input

The program now verifies `InputRecord.EventType == MOUSE_EVENT` before reading the mouse-event fields.
