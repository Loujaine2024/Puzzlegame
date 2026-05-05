import { useState } from "react";
import HomeScreen from "./Components/HomeScreen";
import GameScreen from "./Components/GameScreen";
import PuzzleGame from "./Components/PuzzleGame";
import "./App.css";


function App() {
  const [screen, setScreen] = useState("home");

  return (
    <>
      {screen === "home" && (
        <HomeScreen
         /* startGame={() => setScreen("game")}*/
         startGame={() => setScreen("puzzle")}
          /*startPuzzle={() => setScreen("puzzle")}*/ // 🔥 nouveau bouton
        />
      )}

      {screen === "game" && <GameScreen />}

      {screen === "puzzle" && <PuzzleGame />}
    </>
  );
}

export default App;