import { useState } from "react";

export default function Player({ nameDefault, symbol, isActive, onChangeName }) {

    const [isEditting, setIsEditing] = useState(false);
    const [name, setName] = useState(nameDefault);

    function handleEditClick() {
        setIsEditing((prev) => !prev);
        if(isEditting)
            onChangeName(symbol, name);
    }

    let displayName = <span className="player-name">{name}</span>;

    if (isEditting) {
        displayName = <input className="player-name" value={name} onChange={(e) => setName(e.target.value)} />;
    }
    return (
        <li className={isActive ? 'active' : undefined}>
            <span className="player">
                {displayName}
                <span className="player-symbol">{symbol}</span>
            </span>
            <button onClick={handleEditClick}>{isEditting ? "Save" : "Edit"}</button>
        </li>
    );
}