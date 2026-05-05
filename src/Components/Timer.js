import { useEffect, useState } from "react";

const Timer = ({ setGameOver }) => {
  const [time, setTime] = useState(60);

  useEffect(() => {
    if (time === 0) {
      setGameOver(true);
      return;
    }

    const interval = setInterval(() => {
      setTime((t) => t - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [time]);

  return <h2>Time: {time}s</h2>;
};

export default Timer;