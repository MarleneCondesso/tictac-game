export default function Log({turns}) {
    return(
        <ol id="log">
            {turns.map((turn, index) => {
                return (
                    <li key={`${turn.square.row}-${turn.square.cell}-${index}`}>
                        Player {turn.player} moved to row {turn.square.row + 1}, cell {turn.square.cell + 1}
                    </li>
                );
            })}
        </ol>
    );
}