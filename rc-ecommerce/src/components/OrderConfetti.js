import React, { useEffect, useState } from 'react';
import Confetti from 'react-confetti';

const OrderConfetti = ({ show = true, duration = 5000 }) => {
  const [isActive, setIsActive] = useState(show);

  useEffect(() => {
    if (show) {
      setIsActive(true);
      const timer = setTimeout(() => setIsActive(false), duration);
      return () => clearTimeout(timer);
    }
  }, [show, duration]);

  if (!isActive) return null;

  return (
    <Confetti
      width={window.innerWidth}
      height={window.innerHeight}
      recycle={false}
      numberOfPieces={500}
      gravity={0.3}
    />
  );
};

export default OrderConfetti;
