#include<iostream>
#include<windows.h>
#include<ctime>
#include<conio.h>
#include<math.h>
using namespace std;

#define CAPACITY 10
#define MAXROW 100
#define MAXCOL 200


void getRowColbyLeftClick(int& rpos, int& cpos)
{
	HANDLE hInput = GetStdHandle(STD_INPUT_HANDLE);
	DWORD Events;
	INPUT_RECORD InputRecord;
	SetConsoleMode(hInput, ENABLE_PROCESSED_INPUT | ENABLE_MOUSE_INPUT |
		ENABLE_EXTENDED_FLAGS);
	do
	{
		ReadConsoleInput(hInput, &InputRecord, 1, &Events);
		if (InputRecord.EventType == MOUSE_EVENT &&
			InputRecord.Event.MouseEvent.dwButtonState ==
			FROM_LEFT_1ST_BUTTON_PRESSED)
		{
			cpos = InputRecord.Event.MouseEvent.dwMousePosition.X;
			rpos = InputRecord.Event.MouseEvent.dwMousePosition.Y;
			break;
		}
	} while (true);
}

void gotoRowCol(int rpos, int cpos)
{
	COORD scrn;
	HANDLE hOuput = GetStdHandle(STD_OUTPUT_HANDLE);
	scrn.X = cpos;
	scrn.Y = rpos;
	SetConsoleCursorPosition(hOuput, scrn);
}

void color(int k)
{
	HANDLE hConsole = GetStdHandle(STD_OUTPUT_HANDLE);
	SetConsoleTextAttribute(hConsole, k);
}

void hideConsoleCursor()
{
	HANDLE hConsole = GetStdHandle(STD_OUTPUT_HANDLE);
	CONSOLE_CURSOR_INFO cursorInfo;
	GetConsoleCursorInfo(hConsole, &cursorInfo);
	cursorInfo.bVisible = false;
	SetConsoleCursorInfo(hConsole, &cursorInfo);
}

void init(int& NOP, int& R, int& C, int& winC, char PNames[][MAXCOL],
	char PSym[], char B[][MAXCOL], int& Turn, int mode) {

	do {
		cout << "Enter number of rows (1-" << MAXROW << "): ";
		cin >> R;
		if (cin.fail()) {
			cin.clear();
			cin.ignore(1000, '\n');
			R = 0;
		}
	} while (R < 1 || R > MAXROW);

	do {
		cout << "Enter number of columns (1-" << MAXCOL << "): ";
		cin >> C;
		if (cin.fail()) {
			cin.clear();
			cin.ignore(1000, '\n');
			C = 0;
		}
	} while (C < 1 || C > MAXCOL);

	do {
		cout << "Enter win count (2-" << ((R > C) ? R : C) << "): ";
		cin >> winC;
		if (cin.fail()) {
			cin.clear();
			cin.ignore(1000, '\n');
			winC = 0;
		}
	} while (winC < 2 || winC > ((R > C) ? R : C));

	if (mode == 2) {
		NOP = 2;
	}
	else {
		do {
			cout << "Enter number of players (2-" << CAPACITY << "): ";
			cin >> NOP;
			if (cin.fail()) {
				cin.clear();
				cin.ignore(1000, '\n');
				NOP = 0;
			}
		} while (NOP < 2 || NOP > CAPACITY);
	}

	for (int i = 0; i < NOP; i++) {

		cout << "Enter Player " << i + 1 << " Name: ";
		cin >> ws;
		cin.getline(PNames[i], MAXCOL);

		bool invalidSymbol;
		do {
			invalidSymbol = false;
			cout << "Enter Player " << i + 1 << " Symbol: ";
			cin >> PSym[i];

			if (PSym[i] == '-') {
				invalidSymbol = true;
			}

			for (int j = 0; j < i; j++) {
				if (PSym[i] == PSym[j]) {
					invalidSymbol = true;
				}
			}

			if (invalidSymbol) {
				cout << "Symbol must be unique and cannot be '-'.\n";
			}
		} while (invalidSymbol);
	}

	for (int i = 0; i < R; i++) {
		for (int j = 0; j < C; j++) {
			B[i][j] = '-';
		}
	}

	Turn = rand() % NOP;
}


void printBoard(char board[][MAXCOL], int R, int C, char PSym[], int NOP) {

	for (int i = 0; i < R; i++) {

		for (int j = 0; j < C; j++) {

			char cell = board[i][j];

			if (cell == '-') {
				color(8);
			}
			else {
				for (int p = 0; p < NOP; p++) {
					if (cell == PSym[p]) {
						int colors[] = { 12, 10, 14, 13, 9 };
						color(colors[p % 5]);
					}
				}
			}

			cout << cell << " ";

			color(7);
		}

		cout << endl;
	}
}

void displayMsg(char PNames[][MAXCOL], char PSym[], int Turn) {

	gotoRowCol(0, 0);
	color(14);
	cout << "========================================" << endl;
	color(15);
	cout << "  TURN: " << PNames[Turn] << " (" << PSym[Turn] << ")" << endl;
	color(14);
	cout << "========================================" << endl;
	color(7);

}



bool isValid(char board[][MAXCOL], int r, int c, int R, int C) {
	if (r >= 0 && r < R && c >= 0 && c < C) {
		if (board[r][c] == '-') {
			return true;
		}
	}
	return false;
}

void selectCell(char board[][MAXCOL], int& row, int& col, char sym, int R, int C) {
	bool validMove = false;

	do {

		int clickRow, clickCol;
		getRowColbyLeftClick(clickRow, clickCol);

		int boardRow = clickRow - 4;
		int boardCol = clickCol / 2;

		if (isValid(board, boardRow, boardCol, R, C)) {
			row = boardRow;
			col = boardCol;

			board[row][col] = sym;

			gotoRowCol(row + 4, col * 2);
			cout << sym;

			validMove = true;
		}

	} while (!validMove);
}

void TurnChange(int& Turn, int NOP)
{
	Turn = (Turn + 1) % NOP;
}


bool isWinhorizontal(char board[][MAXCOL], int r, int c, int winCount, int C, char sym) {

	int count = 0;
	if (c + winCount - 1 >= C) {
		return false;
	}

	else {
		for (int c1 = 0; c1 < winCount; c1++) {
			if (board[r][c + c1] == sym) {
				count++;
			}

		}
	}

	return (count == winCount);

}

bool isWinVertical(char board[][MAXCOL], int r, int c, int winCount, int R, char sym) {

	int count = 0;
	if (r + winCount - 1 >= R) {
		return false;
	}

	else {
		for (int r1 = 0; r1 < winCount; r1++) {
			if (board[r + r1][c] == sym) {
				count++;
			}

		}
	}

	return (count == winCount);

}


bool isWindiagonalleft(char board[][MAXCOL], int r, int c, int winCount, int R, char sym) {

	int count = 0;

	if (r + (winCount - 1) >= R || c - (winCount - 1) < 0) {
		return false;
	}
	else {
		for (int i = 0; i < winCount; i++) {
			if (board[r + i][c - i] == sym) {
				count++;
			}
		}
	}


	return (count == winCount);

}


bool isWindiagonalright(char board[][MAXCOL], int r, int c, int winCount, int R, int C, char sym) {

	int count = 0;

	if (r + (winCount - 1) >= R || c + (winCount - 1) >= C) {
		return false;
	}
	else {
		for (int i = 0; i < winCount; i++) {
			if (board[r + i][c + i] == sym) {
				count++;
			}
		}
	}


	return (count == winCount);

}

bool win(char board[][MAXCOL], int rows, int cols, int winCount, char sym) {

	for (int i = 0; i < rows; i++) {
		for (int j = 0; j < cols; j++) {

			if (board[i][j] == sym) {

				if (isWinhorizontal(board, i, j, winCount, cols, sym) ||
					isWinVertical(board, i, j, winCount, rows, sym) ||
					isWindiagonalleft(board, i, j, winCount, rows, sym) ||
					isWindiagonalright(board, i, j, winCount, rows, cols, sym)) {

					return true;
				}
			}
		}
	}

	return false;
}


bool draw(char board[][MAXCOL], int r, int c) {

	for (int i = 0; i < r; i++) {
		for (int j = 0; j < c; j++) {

			if (board[i][j] == '-') {
				return false;
			}

		}
	}

	return true;
}


bool Wintry(char board[][MAXCOL], int r, int c, int R, int C, int winCount, char sym) {

	board[r][c] = sym;
	bool result = win(board, R, C, winCount, sym);
	board[r][c] = '-';

	return result;
}

void computerMove(char board[][MAXCOL], int& r, int& c, int R, int C,
	int winCount, char mySym, char oppSym) {

	// try to win
	for (int i = 0; i < R; i++) {
		for (int j = 0; j < C; j++) {
			if (board[i][j] == '-') {
				if (Wintry(board, i, j, R, C, winCount, mySym)) {
					r = i;
					c = j;
					return;
				}
			}
		}
	}

	// blocking
	for (int i = 0; i < R; i++) {
		for (int j = 0; j < C; j++) {
			if (board[i][j] == '-') {
				if (Wintry(board, i, j, R, C, winCount, oppSym)) {
					r = i;
					c = j;
					return;
				}
			}
		}
	}

	// random move
	do {
		r = rand() % R;
		c = rand() % C;
	} while (board[r][c] != '-');
}

int main() {
	char pNames[CAPACITY][MAXCOL] = {};
	char plySym[CAPACITY] = {};
	char board[MAXROW][MAXCOL] = {};
	int NOP = 0;

	int R = 0, C = 0;
	int rp = 0, cp = 0;

	int turn = 0;
	int winCount = 0;

	srand(time(0));

	int mode;

	do {
		cout << "Select Mode:\n";
		cout << "1. Human vs Human\n";
		cout << "2. Human vs Computer\n";
		cout << "Enter choice: ";
		cin >> mode;
		if (cin.fail()) {
			cin.clear();
			cin.ignore(1000, '\n');
			mode = 0;
		}
	} while (mode != 1 && mode != 2);

	int computerPlayer = -1;

	if (mode == 2) {
		computerPlayer = 1;
	}

	init(NOP, R, C, winCount, pNames, plySym, board, turn, mode);
	system("cls");
	hideConsoleCursor();
	printBoard(board, R, C, plySym, NOP);

	while (true) {

		system("cls");

		displayMsg(pNames, plySym, turn);

		gotoRowCol(4, 0);
		printBoard(board, R, C, plySym, NOP);

		if (mode == 2 && turn == computerPlayer) {

			gotoRowCol(2, 30);
			cout << "Computer is thinking...";

			int opponent;

			if (turn == 0) {
				opponent = 1;
			}
			else {
				opponent = 0;
			}


			computerMove(board, rp, cp, R, C, winCount,
				plySym[turn], plySym[opponent]);

			board[rp][cp] = plySym[turn];
		}
		else {
			selectCell(board, rp, cp, plySym[turn], R, C);
		}

		if (win(board, R, C, winCount, plySym[turn])) {

			system("cls");
			printBoard(board, R, C, plySym, NOP);
			color(10);
			cout << "\nCONGRATULATIONS! " << pNames[turn] << " wins!" << endl;

			break;
		}

		if (draw(board, R, C)) {
			gotoRowCol(R + 5, 1);
			cout << "Match Draw!" << endl;
			break;
		}

		TurnChange(turn, NOP);

	}
	_getch();
	return 0;
}
