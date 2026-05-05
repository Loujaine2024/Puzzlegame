import { useState, useRef, useEffect } from "react";

const gridSize = 12;

const wordsToFind = [
  "PARADISO","CRUNCHEO","GOLDMYTHIC","FORETNOIRE","PRESIDENT",
  "BOULESDOR","MAGTOP","PICSOU","JAW","TWISTER",
  "SPLASH","AMIGO","SWITCH","ALASKA","SYMPHONY"
];

const findWordInGrid = (grid, word) => {
  const directions = [
    { dx: 0, dy: 1, name: "→" },
    { dx: 0, dy: -1, name: "←" },
    { dx: 1, dy: 0, name: "↓" },
    { dx: -1, dy: 0, name: "↑" },
    { dx: 1, dy: 1, name: "↘" },
    { dx: -1, dy: -1, name: "↖" },
    { dx: 1, dy: -1, name: "↙" },
    { dx: -1, dy: 1, name: "↗" },
  ];

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      for (let dir of directions) {
        let found = true;

        for (let i = 0; i < word.length; i++) {
          const nr = r + dir.dx * i;
          const nc = c + dir.dy * i;

          if (
            nr < 0 || nr >= grid.length ||
            nc < 0 || nc >= grid.length ||
            grid[nr][nc] !== word[i]
          ) {
            found = false;
            break;
          }
        }

        if (found) {
          return {
            row: r,
            col: c,
            direction: dir.name
          };
        }
      }
    }
  }

  return null;
};
const GameScreen = () => {
  const [score, setScore] = useState(0);
  const [hintCooldown, setHintCooldown] = useState(false); // ✅ ICI
const [hintCount, setHintCount] = useState(10);
const [showHint, setShowHint] = useState(false);
const [hintCells, setHintCells] = useState([]);
const [displayScore, setDisplayScore] = useState(0);
const [floatingPoints, setFloatingPoints] = useState(null);
const [feedback, setFeedback] = useState("");
const [showWin, setShowWin] = useState(false);
const messages = [
  "🔥 Great!",
  "💥 Excellent!",
  "👏 Bravo!",
  "✨ Amazing!",
  "🚀 Wow!",
  "🏆 Genius!",
  "⚡ Perfect!"
];
const showRandomMessage = () => {
  const msg = messages[Math.floor(Math.random() * messages.length)];
  setFeedback(msg);

  setTimeout(() => {
    setFeedback("");
  }, 1200);
};
  const sendScore = async () => {
    await fetch("http://127.0.0.1:8000/api/score/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: "Loujaine",
        score: score,
      }),
    });
  };
  const [grid, setGrid] = useState([]);
  const [selected, setSelected] = useState([]);
  const [currentWord, setCurrentWord] = useState("");
  const [foundWords, setFoundWords] = useState([]);
  const [validatedCells, setValidatedCells] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
const directions = [
  [0, 1],[0, -1],[1, 0],[-1, 0],
  [1, 1],[-1, -1],[1, -1],[-1, 1],
];

const generateGrid = (words, size = 12) => {
  const grid = Array(size).fill(null).map(() => Array(size).fill(""));

  const placeWord = (word) => {
    let placed = false;
    let attempts = 0;

    const finalWord = Math.random() > 0.5
      ? word.split("").reverse().join("")
      : word;

    while (!placed && attempts < 200) {
      attempts++;

      const dir = directions[Math.floor(Math.random() * directions.length)];
      const row = Math.floor(Math.random() * size);
      const col = Math.floor(Math.random() * size);

      let fits = true;

      for (let i = 0; i < finalWord.length; i++) {
        const r = row + dir[0] * i;
        const c = col + dir[1] * i;

        if (
          r < 0 || r >= size ||
          c < 0 || c >= size ||
          (grid[r][c] !== "" && grid[r][c] !== finalWord[i])
        ) {
          fits = false;
          break;
        }
      }

      if (fits) {
        for (let i = 0; i < finalWord.length; i++) {
          const r = row + dir[0] * i;
          const c = col + dir[1] * i;
          grid[r][c] = finalWord[i];
        }
        placed = true;
      }
    }
  };

  words.forEach(placeWord);

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  

  return grid.map(row =>
    row.map(cell =>
      cell || letters[Math.floor(Math.random() * letters.length)]
    )
  );
};
  

  // 🧠 SUGGESTION
  const [hint, setHint] = useState("");

  const selectedRef = useRef([]);

  // 🔊 SONS
  const playSound = (type) => {
    const audio = new Audio(`/Sounds/${type}.mp3`);
    audio.play();
  };

  // ⭐ étoiles
  const getStars = () => {
    if (score > 200) return "⭐⭐⭐";
    if (score > 100) return "⭐⭐";
    return "⭐";
  };

  // 🧠 suggestion simple (IA basique)
 const generateHint = () => {
  if (hintCount === 0) return;

  const remaining = wordsToFind.filter(w => !foundWords.includes(w));
  if (remaining.length === 0) return;

  const word = remaining[Math.floor(Math.random() * remaining.length)];
  const result = findWordInGrid(grid, word);

  if (result) {
    const cells = [];

    const dirMap = {
      "→": [0, 1],
      "←": [0, -1],
      "↓": [1, 0],
      "↑": [-1, 0],
      "↘": [1, 1],
      "↖": [-1, -1],
      "↙": [1, -1],
      "↗": [-1, 1],
    };

    const [dx, dy] = dirMap[result.direction];

    for (let i = 0; i < word.length; i++) {
      cells.push({
        row: result.row + dx * i,
        col: result.col + dy * i,
      });
    }

    // 🔥 afficher hint
    setHintCells(cells);
    setShowHint(true);

    // 🔢 décrémenter
    setHintCount(prev => prev - 1);

    // ⏳ disparition après 1.5s
    setTimeout(() => {
      setShowHint(false);
      setHintCells([]);
    }, 1500);
  }
};

  // 🌍 leaderboard local
  const saveScore = () => {
    const scores = JSON.parse(localStorage.getItem("leaderboard")) || [];
    scores.push(score);
    localStorage.setItem("leaderboard", JSON.stringify(scores.sort((a,b)=>b-a)));
  };
useEffect(() => {
  if (displayScore < score) {
    const increment = Math.ceil((score - displayScore) / 10);

    const timer = setTimeout(() => {
      setDisplayScore(displayScore + increment);
    }, 30);

    return () => clearTimeout(timer);
  }
}, [score, displayScore]); 
  useEffect(() => {
    setGrid(generateGrid(wordsToFind, gridSize));
  }, []);

  const handleMouseDown = (row, col) => {
    setIsDragging(true);
    playSound("click");

    const letter = grid[row][col];

    selectedRef.current = [{ row, col }];
    setSelected([{ row, col }]);
    setCurrentWord(letter);
  };

  const handleMouseEnter = (row, col) => {
    if (!isDragging) return;

    const exists = selectedRef.current.find(p => p.row === row && p.col === col);
    if (exists) return;

    const letter = grid[row][col];

    selectedRef.current.push({ row, col });
    setSelected([...selectedRef.current]);
    setCurrentWord(prev => prev + letter);
  };

 const handleMouseUp = () => {
  setIsDragging(false);

  const reversed = currentWord.split("").reverse().join("");

  const isValid =
    wordsToFind.includes(currentWord) ||
    wordsToFind.includes(reversed);

  if (isValid && !foundWords.includes(currentWord)) {

    setFoundWords(prev => [...prev, currentWord]);
    setValidatedCells(prev => [...prev, ...selected]);

    const points = currentWord.length * 10;
    setScore(prev => prev + points);

    setFloatingPoints(points);
    setTimeout(() => setFloatingPoints(null), 800);

    playSound("success");

    // ⭐ UNIQUEMENT ICI
    showRandomMessage();
  }

  setSelected([]);
  setCurrentWord("");
  selectedRef.current = [];
};

  useEffect(() => {
    if (foundWords.length === wordsToFind.length) {
      saveScore();
      setShowWin(true);
playSound("success");
    }
  }, [foundWords]);

  return (
    
    
    <div className="game-container" style={{
    backgroundImage: `url("/images/bg1.png")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    minHeight: "100vh"
  }}>

      
      {/* FEEDBACK GLOBAL */}
{feedback && (
  <div className="feedback-popup">
    {feedback}
  </div>
)}
{showWin && (
  <div className="win-overlay">
    <div className="win-box">
      <h1>🎉 YOU WIN!</h1>
      <p>Score: {score}</p>

      <button onClick={() => window.location.reload()}>
        🔄 Play Again
      </button>
    </div>
  </div>
)}
      {/* SCORE */}
     <div className="score-container">
  <div className="score-box">
    <img src="/images/score.png" alt="Word Puzzle" className="game-title" />
    <span className="score-value">{displayScore}</span>
    <div className="stars">{getStars()}</div>
  </div>
</div>

      {/* HINT */}
      <button 
  className="hint-btn" 
  onClick={generateHint}
  disabled={hintCount === 0}
>
  <span>{hintCooldown ? "⏳ Wait..." : "💡 Hint"}</span>
</button>
      <p>{hint}</p>

      {/* WORDS */}
      <div className="words-marquee">
  <div className="words-track">
    {wordsToFind.concat(wordsToFind).map((word, i) => (
      <span
        key={i}
        className={`word ${foundWords.includes(word) ? "found" : ""}`}
      >
        {word}
      </span>
    ))}
  </div>
</div>

    <div className="logo">
  <img src="/images/logo.png" alt="logo" />
  </div>  

      {/* GRID */}
      <div className="grid" onMouseLeave={handleMouseUp}>
        {grid.map((row, r) =>
          row.map((letter, c) => {
            const isSelected = selected.find(p => p.row === r && p.col === c);
            const isValid = validatedCells.find(p => p.row === r && p.col === c);
            const isHint = showHint && hintCells.some(p => p.row === r && p.col === c);


            return (
              
              <div
  key={`${r}-${c}`}
  className={`cell ${isSelected ? "active" : ""} ${isValid ? "valid" : ""} ${isHint ? "hint" : ""}`}
  onMouseDown={() => handleMouseDown(r, c)}
  onMouseEnter={() => handleMouseEnter(r, c)}
  onMouseUp={handleMouseUp}
>
  {letter}
  
</div>
            );
          })
        )}

        {/* 🔥 LIGNE SVG */}
        <svg className="line-layer">
          {selected.length > 1 && (
            <line
              x1={selected[0].col * 60 + 30}
              y1={selected[0].row * 60 + 30}
              x2={selected[selected.length - 1].col * 60 + 30}
              y2={selected[selected.length - 1].row * 60 + 30}
              stroke="#ff4d6d"
              strokeWidth="6"
              strokeLinecap="round"
            />
          )}
        </svg>

      </div>
    </div>
  );
};

export default GameScreen;