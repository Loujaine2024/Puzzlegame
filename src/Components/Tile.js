import { motion } from "framer-motion";

const Tile = ({ letter, onClick }) => {
  return (
    <motion.div
      className="tile"
      whileHover={{ scale: 1.2 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
    >
      {letter}
    </motion.div>
  );
};

export default Tile;