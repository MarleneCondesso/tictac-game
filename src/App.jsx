import Player from "./components/Player";
import GameBoard from "./components/GameBoard";
import { useState, useEffect } from "react";
import Log from "./components/Log";
import GameOver from "./components/GameOver";

const PLAYERS = {
  X: "Player 1",
  O: "Computer"
};

const WINNING_COMBINATIONS = [
  // Rows
  [{ row: 0, cell: 0 }, { row: 0, cell: 1 }, { row: 0, cell: 2 }],
  [{ row: 1, cell: 0 }, { row: 1, cell: 1 }, { row: 1, cell: 2 }],
  [{ row: 2, cell: 0 }, { row: 2, cell: 1 }, { row: 2, cell: 2 }],
  // Columns
  [{ row: 0, cell: 0 }, { row: 1, cell: 0 }, { row: 2, cell: 0 }],
  [{ row: 0, cell: 1 }, { row: 1, cell: 1 }, { row: 2, cell: 1 }],
  [{ row: 0, cell: 2 }, { row: 1, cell: 2 }, { row: 2, cell: 2 }],
  // Diagonals
  [{ row: 0, cell: 0 }, { row: 1, cell: 1 }, { row: 2, cell: 2 }],
  [{ row: 0, cell: 2 }, { row: 1, cell: 1 }, { row: 2, cell: 0 }],
];

const INITIAL_GAME_BOARD = [
  [null, null, null],
  [null, null, null],
  [null, null, null],
];

/**
 * Determines the active player based on the number of turns.
 * @param {Array} turns - The array of game turns.
 * @returns {string} The symbol of the active player ('X' or 'O').
 */
function deriveActivePlayer(turns) {
  return turns.length % 2 === 0 ? "X" : "O";
}

function deriveGameBoard(gameTurns) {
  const board = INITIAL_GAME_BOARD.map(row => [...row]);

  for (const turn of gameTurns) {
    const { row, cell } = turn.square;
    board[row][cell] = turn.player;
  }

  return board;
}

/**
 * Determines the winner of the game by checking all winning combinations.
 * @param {Array} board - The 3x3 game board array.
 * @returns {string|null} The symbol of the winner ('X' or 'O') or null if no winner.
 */
function deriveWinner(board) {
  for (const combination of WINNING_COMBINATIONS) {
    const a = board[combination[0].row][combination[0].cell];
    const b = board[combination[1].row][combination[1].cell];
    const c = board[combination[2].row][combination[2].cell];

    if (a && a === b && a === c) {
      return a;
    }
  }
  return null;
}

export default function App() {
  const [namePlayers, setNamePlayers] = useState(PLAYERS);
  const [gameTurns, setGameTurns] = useState([]);
  const [gameMode, setGameMode] = useState("multiplayer");

  const activePlayer = deriveActivePlayer(gameTurns);
  const gameBoard = deriveGameBoard(gameTurns);
  const winnerSymbol = deriveWinner(gameBoard);

  const winner = winnerSymbol ? namePlayers[winnerSymbol] : null;
  const hasDraw = gameTurns.length === 9 && !winner;
  const isGameOver = winner || hasDraw;

  /**
   * Registers a move on the game board by updating the game turns state.
   * Prevents moves on already occupied squares.
   * @param {number} row - The row index of the move.
   * @param {number} cell - The cell index of the move.
   */
  function makeMove(row, cell) {
    setGameTurns(prev => {
      if (prev.some(turn => turn.square.row === row && turn.square.cell === cell)) {
        return prev;
      }

      return [
        {
          square: { row, cell },
          player: deriveActivePlayer(prev)
        },
        ...prev
      ];
    });
  }

  /**
   * Handles a human player's move on the game board.
   * Prevents moves if the game is over or if it's the computer's turn in computer mode.
   * @param {number} row - The row index of the move.
   * @param {number} cell - The cell index of the move.
   */
  function handleHumanMove(row, cell) {
    if (isGameOver) return;
    if (gameMode === "computer" && activePlayer === "O") return;

    makeMove(row, cell);
  }

  /**
   * Determines the computer's move using a simple AI strategy.
   * Prioritizes winning moves, then blocking the opponent, then center, corners, and random.
   * @param {Array} board - The current 3x3 game board array.
   * @returns {Object} An object with row and cell properties for the move.
   */
  function getComputerMove(board) {
    const available = [];

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (board[r][c] === null) {
          available.push({ row: r, cell: c });
        }
      }
    }

    // Tentar ganhar
    for (const move of available) {
      const testBoard = board.map(row => [...row]);
      testBoard[move.row][move.cell] = "O";
      if (deriveWinner(testBoard) === "O") {
        return move;
      }
    }

    // Bloquear o jogador
    for (const move of available) {
      const testBoard = board.map(row => [...row]);
      testBoard[move.row][move.cell] = "X";
      if (deriveWinner(testBoard) === "X") {
        return move;
      }
    }

    // Centro
    if (board[1][1] === null) {
      return { row: 1, cell: 1 };
    }

    // Cantos
    const corners = available.filter(
      m => (m.row === 0 || m.row === 2) && (m.cell === 0 || m.cell === 2)
    );
    if (corners.length) {
      return corners[Math.floor(Math.random() * corners.length)];
    }

    // Aleatório
    return available[Math.floor(Math.random() * available.length)];
  }

  /**
   * Effect hook to handle automatic computer moves in computer mode.
   * Triggers when it's the computer's turn and the game is not over.
   * Delays the move by 500ms for better user experience.
   */
  useEffect(() => {
    if (
      gameMode === "computer" &&
      activePlayer === "O" &&
      !isGameOver
    ) {
      const move = getComputerMove(gameBoard);

      setTimeout(() => {
        makeMove(move.row, move.cell);
      }, 500);
    }
  }, [activePlayer, gameMode, isGameOver, gameBoard]);

  /**
   * Handles changes to the game mode selection.
   * Resets the game turns when the mode changes.
   * @param {Event} e - The change event from the select element.
   */
  function handleGameModeChange(e) {
    setGameMode(e.target.value);
    setGameTurns([]);
  }

  return (
    <main>
      <div id="game-container">
        <div id="game-mode-selector">
          <label>Modo de Jogo:</label>
          <select value={gameMode} onChange={handleGameModeChange}>
            <option value="multiplayer">Multiplayer</option>
            <option value="computer">Computador</option>
          </select>
        </div>

        <ol id="players" className="highlight-player">
          <Player
            nameDefault={namePlayers.X}
            symbol="X"
            isActive={activePlayer === "X"}
            onChangeName={(s, n) =>
              setNamePlayers(prev => ({ ...prev, [s]: n }))
            }
          />
          <Player
            nameDefault={namePlayers.O}
            symbol="O"
            isActive={activePlayer === "O"}
            isComputer={gameMode === "computer"}
            onChangeName={(s, n) =>
              setNamePlayers(prev => ({ ...prev, [s]: n }))
            }
          />
        </ol>

        {(winner || hasDraw) && (
          <GameOver
            winner={winner}
            handleRematch={() => setGameTurns([])}
          />
        )}

        <GameBoard board={gameBoard} onCellClick={handleHumanMove} />
      </div>

      <Log turns={gameTurns} />
    </main>
  );
}
