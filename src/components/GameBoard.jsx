import { useState } from "react";



export default function GameBoard({ onCellClick, board }) {


    return (
        <ol id="game-board">
            {board.map((row, rowIndex) => (
                <li key={rowIndex}>
                    <ol>
                        {row.map((symbol, cellIndex) => (
                            <li key={cellIndex}>
                                <button onClick={() => onCellClick(rowIndex, cellIndex)} disabled={symbol !== null}>
                                    {symbol}
                                </button>
                            </li>
                        ))}
                    </ol>
                </li>
            ))}
        </ol>
    );
}