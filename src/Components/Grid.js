import React from "react";
import Tile from "./Tile";

const Grid = ({ grid, onClick }) => {
  return (
    <div className="grid">
      {grid.map((letter, index) => (
        <Tile key={index} letter={letter} onClick={() => onClick(letter)} />
      ))}
    </div>
  );
};

export default Grid;