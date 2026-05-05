import { motion } from "framer-motion";

const HomeScreen = ({ startGame }) => {
  return (
    <div className="home">

      {/* LOGO EN HAUT GAUCHE */}
      <div className="logo">
        <img src="/images/logo.png" alt="logo" />
      </div>

      {/* IMAGE CENTRALE */}
      <motion.img
  src="/images/puzzle_game_selja.png"
  alt="Game Title"
  className="title-logo"
  initial={{ scale: 0.8, opacity: 0 }}
  animate={{ 
    scale: 1, 
    opacity: 1,
    y: [0, -15, 0] // 🔥 flottement
  }}
  transition={{ 
    duration: 0.6,
    y: {
      repeat: Infinity,
      duration: 2,
      ease: "easeInOut"
    }
  }}
/>

      {/* TEXTE */}
      <motion.p
        className="subtitle"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        🎮 Résous le puzzle et gagne une récompense !
      </motion.p>

      {/* BOUTON */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="btn play"
        onClick={startGame}
      >
        🚀 Play Now
      </motion.button>

    </div>
  );
};

export default HomeScreen;