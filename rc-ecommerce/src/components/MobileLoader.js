import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const MobileLoader = () => {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: '#fff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999
      }}
    >
      <motion.img
        src="/logo1.svg"
        alt="Wing Hobbies"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        style={{
          width: '150px',
          height: 'auto'
        }}
      />
      
      <motion.div
        style={{
          marginTop: '2rem',
          display: 'flex',
          gap: '8px'
        }}
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -15, 0]
            }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.15
            }}
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#ffc107'
            }}
          />
        ))}
      </motion.div>

      <motion.p
        style={{
          color: '#999',
          fontSize: '0.85rem',
          marginTop: '1.5rem',
          fontWeight: '500'
        }}
      >
        Loading{dots}
      </motion.p>
    </motion.div>
  );
};

export default MobileLoader;
