
import Player from "./components/Player";
import GameBoard from "./components/GameBoard";
import { useState } from "react";
import Log from "./components/Log";
import GameOver from "./components/GameOver";

const PLAYERS = {
  X: "Player 1",
  O: "Player 2"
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

function deriveActivePlayer(turns) {
  let currentPlayer = 'X';

  if (turns.length > 0 && turns[0].player === 'X') {
    currentPlayer = 'O';
  }
  return currentPlayer;
}


function deriveWinner(gameBoard, namePlayers) {
  let winner;
  for (const combination of WINNING_COMBINATIONS) {

    const firstSquare = gameBoard[combination[0].row][combination[0].cell];
    const secondSquare = gameBoard[combination[1].row][combination[1].cell];
    const thirdSquare = gameBoard[combination[2].row][combination[2].cell];

    if (firstSquare && firstSquare === secondSquare && firstSquare === thirdSquare) {
      winner = namePlayers[firstSquare];
    }
  }
  return winner;
}

function deriveGameBoard(gameTurns) {
    let gameBoard = INITIAL_GAME_BOARD.map(row => [...row]);

  for (let turn of gameTurns) {
    const { square, player } = turn;
    const { row, cell } = square;
    gameBoard[row][cell] = player;
  }
  return gameBoard;
}


function App() {
  
  const [namePlayers, setNamePlayers] = useState(PLAYERS);
  const [gameTurns, setGameTurns] = useState([]);

  const activePlayer = deriveActivePlayer(gameTurns);
  const gameBoard = deriveGameBoard(gameTurns);
  const winner = deriveWinner(gameBoard, namePlayers);

  const hasDraw = gameTurns.length === 9 && !winner;

  function handleCellClick(rowIndex, cellIndex) {

    setGameTurns((prev) => {

      const currentPlayer = deriveActivePlayer(prev);

      const updatedTurns = [{
        square: {
          row: rowIndex,
          cell: cellIndex
        },
        player: currentPlayer
      }, ...prev];

      return updatedTurns;
    });
  }

  const handlePlayerNameChange = (symbol, newName) => {
    setNamePlayers((prev) => ({
      ...prev,
      [symbol]: newName
    }));
  }
  return (
    <main>
      <div id="game-container">
        <ol id="players" className="highlight-player">
          <Player nameDefault={namePlayers.X} symbol="X" isActive={activePlayer === 'X'} onChangeName={handlePlayerNameChange} />
          <Player nameDefault={namePlayers.O} symbol="O" isActive={activePlayer === 'O'} onChangeName={handlePlayerNameChange} />
        </ol>
        {(winner || hasDraw) && <GameOver winner={winner} handleRematch={() => setGameTurns([])} />}
        <GameBoard onCellClick={(rowIndex, cellIndex) => handleCellClick(rowIndex, cellIndex)} activePlayerSymbol={activePlayer} board={gameBoard} />
      </div>
      <Log turns={gameTurns} />
    </main>
  )
}

export default App
