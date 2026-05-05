import { useState, useEffect } from "react";
import styles from "../PuzzleGame.module.css";
import confetti from "canvas-confetti";

const levels = {
  easy: 3,
  medium: 4,
  hard: 6,
};

const shuffleArray = (arr) => {
  return [...arr]
    .map(v => ({ ...v }))
    .sort(() => Math.random() - 0.5);
};
const PuzzleGame = () => {
  const [showReward, setShowReward] = useState(false);
const audioRef = new Audio("/Sounds/success.mp3");
const [imageIndex, setImageIndex] = useState(0);
  const [size, setSize] = useState(3); // 👈 dynamique
  const [pieces, setPieces] = useState([]);
  const [solved, setSolved] = useState(false);
  const [locked, setLocked] = useState([]);
const [showWin, setShowWin] = useState(false);
const [swapping, setSwapping] = useState(null);
const [time, setTime] = useState(0);
const [score, setScore] = useState(0);
const [isRunning, setIsRunning] = useState(true);
const [moves, setMoves] = useState(0);
const [combo, setCombo] = useState(0);
const [bestCombo, setBestCombo] = useState(0);
const [transition, setTransition] = useState(false);
const [lastScores, setLastScores] = useState({
  3: 0,
  4: 0,
  6: 0
});
const images = [
  "/images/c1.jpg",
  "/images/c2.jpg",
  "/images/c6.jpg",
  "/images/c8.jpg",
];
const currentImage = images[imageIndex];
const [direction, setDirection] = useState("right"); // ou "left"
const [animating, setAnimating] = useState(false);
const changeImage = (newIndex) => {
  setAnimating(true);
  setDirection(newIndex > imageIndex ? "right" : "left");

  setTimeout(() => {
    setImageIndex(newIndex);

    // ❌ NE PAS reset pieces ici direct
    generatePuzzle(size);

    setAnimating(false);
  }, 450);
};
const [bestScores, setBestScores] = useState(() => {
  const saved = localStorage.getItem("bestScores");
  return saved ? JSON.parse(saved) : { 3: 0, 4: 0, 6: 0 };
});

  // 🔁 Génération puzzle
  const generatePuzzle = (gridSize) => {
    const initial = [];
    let id = 0;

    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        initial.push({
          id,
          correctIndex: id,
          row,
          col,
        });
        id++;
      }
    }

    setPieces(shuffleArray(initial));
    setSolved(false);
  };

useEffect(() => {
  localStorage.setItem("bestScores", JSON.stringify(bestScores));
}, [bestScores]);
  useEffect(() => {
  if (size > 0) {
    generatePuzzle(size);
  }
}, [size]);
  const handleDragStart = (e, id) => {
  e.dataTransfer.setData("pieceId", id);
};
useEffect(() => {
  if (pieces.length === 0 && size > 0) {
    generatePuzzle(size);
  }
}, [pieces]);
useEffect(() => {
  let interval;

  if (isRunning) {
    interval = setInterval(() => {
      setTime(prev => prev + 1);
    }, 1000);
  }

  return () => clearInterval(interval);
}, [isRunning]);
 const handleDrop = (e, index) => {
  const draggedId = Number(e.dataTransfer.getData("pieceId"));
  const draggedIndex = pieces.findIndex(p => p.id === draggedId);
navigator.vibrate?.(30); // mobile feedback
  const newMoves = moves + 1;
  const newCombo = combo + 1;
  const currentTime = time;

  // ✅ update state
  setMoves(newMoves);
  setCombo(newCombo);
  setBestCombo(prev => Math.max(prev, newCombo));

  setSwapping({ from: draggedIndex, to: index });

  const newPieces = [...pieces];

  [newPieces[index], newPieces[draggedIndex]] =
    [newPieces[draggedIndex], newPieces[index]];

  setPieces(newPieces);

  window.clearTimeout(window.comboTimeout);
  window.comboTimeout = setTimeout(() => setCombo(0), 2000);

  setTimeout(() => setSwapping(null), 300);
  const gain = calculateScoreGain(newCombo);

// pénalité légère du temps
const timePenalty = Math.floor(time / 5);

// score final progressif
setScore(prev => Math.max(0, prev + gain - timePenalty));

  // ✅ DIRECT (pas de setTimeout)
  checkWin(newPieces, newMoves, newCombo, currentTime);
};

const resetGame = (newSize) => {
  setTransition(true);

  setIsRunning(false);

  setTimeout(() => {
    setSolved(false);
    setLocked([]);
    setShowWin(false);
    setSwapping(null);

    setTime(0);
    setScore(0);
    setMoves(0);
    setCombo(0);
    setBestCombo(0);

    setPieces([]);

    setSize(Number(newSize));

    setIsRunning(true);
    setTransition(false);
  }, 300);
  setPieces([]);
setTimeout(() => {
  setSize(Number(newSize));
  generatePuzzle(Number(newSize)); // 🔥 IMPORTANT
  setIsRunning(true);
  setTransition(false);
}, 300);
};

const calculateScoreGain = (combo) => {
  const basePoints = 50;

  // bonus combo progressif
  const comboBonus = combo * 20;

  return basePoints + comboBonus;
};
const checkWin = (pieces, currentMoves, currentCombo, currentTime) => {
navigator.vibrate?.([100, 50, 100]);
  const win = pieces.every((p, i) => {
  return p.correctIndex === i;
});

  if (win && !solved) {

    const newLocked = pieces.map((p, i) => p.correctIndex === i);
    /*backgroundImage: `url('${images[imageIndex]}')`,*/
    setLocked(newLocked);

    setSolved(true);
    setShowWin(true);
  audioRef.currentTime = 0;
audioRef.play().catch(() => {});
    const finalScore = score;

    console.log("WIN DETECTED LEVEL:", size, "SCORE:", finalScore); // 🔍 debug

    setScore(finalScore);

    // ✅ BEST SCORE
    setBestScores(prev => {
      const level = Number(size);
      const previousBest = Number(prev[level]) || 0;

      return {
        ...prev,
        [level]: Math.max(previousBest, finalScore)
      };
    });
    

    // ✅ LAST SCORE
    setLastScores(prev => ({
      ...prev,
      [size]: finalScore
    }));

    setIsRunning(false);

    confetti({
      particleCount: 200,
      spread: 100,
      origin: { y: 0.6 },
    });
  }
};
const getStars = () => {
  if (score > 800) return 3;
  if (score > 500) return 2;
  return 1;
};
 return (
  <div className={styles.container}>
 
    <div className={styles.titleWrapper}>
  <img src="/images/p3.png" alt="Puzzle Glace Selja" />
</div>
    {/* 🎮 BOUTONS NIVEAUX */}
    <div className={styles.topBar}>
  
  <div className={styles.levels}>
    <button onClick={() => resetGame(levels.easy)}>Facile</button>
    <button onClick={() => resetGame(levels.medium)}>Moyen</button>
    <button onClick={() => resetGame(levels.hard)}>Difficile</button>
  </div>

  <div className={styles.bestScore}>
    🏆 Best Score : <span>{bestScores[size]}</span>
  </div>

</div>
    <div className={styles.stats}>
  <p>⏱️ Temps : {time}s</p>
  <p>🎯 Moves : {moves}</p>
  <p>🔥 Combo : {combo}</p>
  <p>🏆 Score : {score}</p>
  <button className={styles.restartBtn} onClick={() => resetGame(size)}>
   Restart
</button>
</div>


    {solved && <h3 className={styles.win}>🎉 Bravo !</h3>}
<div
  className={`${styles.gameWrapper} 
    ${animating ? styles.flip : ""} 
    ${direction === "left" ? styles.left : styles.right}`}
>
  {/* ⬅️ flèche gauche (image) */}
  <button
  className={styles.arrowLeft}
  onClick={() => {
  const newIndex =
    imageIndex === 0 ? images.length - 1 : imageIndex - 1;

  setDirection("left");
  changeImage(newIndex);
}}
>
  ◀
</button>

  {/* IMAGE GAUCHE */}
  <div
  className={`${styles.preview} 
    ${animating ? styles.flip : ""} 
    ${direction === "left" ? styles.left : styles.right}`}
>
  <img src={currentImage} alt="preview" />
</div>

  {/* PUZZLE DROITE */}
  <div
    className={`${styles.grid} ${transition ? styles. fadeZoom : ""}`}
    style={{
      gridTemplateColumns: `repeat(${size}, 1fr)`,
      gridAutoRows: "1fr"
    }}
  >
    {pieces.map((piece, index) => (
      <div
        key={piece.id}
        className={`${styles.piece} ${
          locked[index] ? styles.locked : ""
        } ${
          swapping?.from === index || swapping?.to === index
            ? styles.swapping
            : ""
        }`}
        draggable={!locked[index]}
        onDragStart={(e) => handleDragStart(e, piece.id)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => handleDrop(e, index)}
        style={{
          backgroundImage: `url('${currentImage}')`,
          backgroundSize: `${size * 100}% ${size * 100}%`,
          backgroundPosition: `
            ${(piece.col * 100) / (size - 1)}% 
            ${(piece.row * 100) / (size - 1)}%
          `,
        }}
      />
    ))}
    
  </div>
 {/* ➡️ flèche droite (puzzle) */}
    <button
  className={styles.arrowRight}
  onClick={() => {
  const newIndex = (imageIndex + 1) % images.length;

  setDirection("right");
  changeImage(newIndex);
}}
>
  ▶
</button>
</div>


   <div className="logo">
  <img src="/images/logo.png" alt="logo" />
  </div> 

    {/* WIN SCREEN */}
{showWin && (
  <div className={styles.overlayWin}>
    
    <h1>🎉 You Win!</h1>

    <div className={styles.stars}>
      {"⭐".repeat(getStars())}
    </div>

    <div className={styles.summary}>
      <p>⏱️ Temps : {time}s</p>
      <p>🎯 Moves : {moves}</p>
      <p>🔥 Best Combo : {bestCombo}</p>
      <p>🏆 Score : {score}</p>
    </div>

    {/* 🎮 ACTIONS */}
    <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>

      <button onClick={() => {
        if (size === 3) resetGame(4);
        else if (size === 4) resetGame(6);
      }}>
        ➡️ Niveau suivant
      </button>

      <button onClick={() => {
        setShowWin(false);
        setShowReward(true);
      }}>
        🎁 Récompense
      </button>

      <button onClick={() => resetGame(size)}>
        🔄 Rejouer
      </button>

    </div>

  </div>
)}
{showReward && (
  <div className={styles.overlayWin}>

    <h1>🎁 Récompense obtenue</h1>

    <div style={{
      background: "white",
      color: "#000",
      padding: "20px",
      borderRadius: "15px",
      textAlign: "center",
      maxWidth: "400px"
    }}>
      
       <h2>🔥 Code exclusif Flash Sale</h2>
  <h1 style={{ color: "#ff4d6d" }}>SELJAFLASH</h1>

  <p>⚡ Accès à une offre exclusive limitée dans le temps</p>
  <p>💸 Jusqu’à -15% sur une sélection d’articles</p>
  <p>⏳ Valable uniquement 24h</p>
  <p>🚨 Offre réservée aux gagnants du jeu</p>
  <p>🌐 site : selja.tn</p>

    </div>

    <button onClick={() => {
      setShowReward(false);
      resetGame(size);
    }}>
      🔙 Retour au jeu
    </button>

  </div>
)}
  </div>
);
};

export default PuzzleGame;